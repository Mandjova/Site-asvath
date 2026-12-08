-- Migração 0006_funcoes_privilegiadas
-- Fase 3 · revisão estática feita; AINDA NÃO EXECUTADA contra PostgreSQL (ver docs/FASE-3-TESTES.md)
-- Todas as funções: proprietário asvath_definer, search_path fixo, objectos qualificados,
-- EXECUTE só aos papéis que precisam. As colunas de saída têm prefixo out_ para nunca colidirem
-- com colunas das tabelas (ambiguidade em PL/pgSQL).

GRANT SELECT, INSERT, UPDATE ON app.submissions                TO asvath_definer;
GRANT INSERT                  ON app.submission_status_history TO asvath_definer;
GRANT SELECT, INSERT, UPDATE ON app.notifications              TO asvath_definer;
GRANT SELECT, INSERT, UPDATE ON app.rate_limit_buckets         TO asvath_definer;
GRANT USAGE ON SEQUENCE app.submission_status_history_id_seq, app.notifications_id_seq TO asvath_definer;

-- 6.1 Submissão pública: idempotente; submissão + notificação na MESMA transacção.
CREATE FUNCTION app.submit_submission(
  p_client_id text, p_category text, p_name text, p_phone text, p_email text,
  p_service_interest text, p_message text,
  p_quote_service_type text, p_quote_measures text, p_quote_quantity integer, p_quote_deadline text
) RETURNS TABLE (out_id uuid, out_category text, out_received_at timestamptz, out_created boolean)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, app AS $$
DECLARE
  v_id uuid; v_at timestamptz; v_cat text; v_status text;
BEGIN
  v_status := CASE p_category WHEN 'CONTACT_MESSAGE' THEN 'NEW' ELSE 'RECEIVED' END;

  INSERT INTO app.submissions AS s (client_submission_id, category, status, name, phone, email, message,
      service_interest, quote_service_type, quote_measures, quote_quantity, quote_deadline)
  VALUES (p_client_id, p_category, v_status, p_name, p_phone, p_email, p_message,
      p_service_interest, p_quote_service_type, p_quote_measures, p_quote_quantity, p_quote_deadline)
  ON CONFLICT (client_submission_id) DO NOTHING
  RETURNING s.id, s.created_at, s.category INTO v_id, v_at, v_cat;

  IF v_id IS NULL THEN
    -- repetição do mesmo clientSubmissionId: devolve o registo GRAVADO (sem duplicar nem renotificar)
    SELECT s.id, s.created_at, s.category INTO v_id, v_at, v_cat
      FROM app.submissions s WHERE s.client_submission_id = p_client_id;
    RETURN QUERY SELECT v_id, v_cat, v_at, false;
    RETURN;
  END IF;

  INSERT INTO app.notifications (submission_id, type)
  VALUES (v_id, CASE v_cat WHEN 'CONTACT_MESSAGE' THEN 'NEW_CONTACT_MESSAGE' ELSE 'NEW_QUOTE_REQUEST' END)
  ON CONFLICT (submission_id, type) DO NOTHING;

  RETURN QUERY SELECT v_id, v_cat, v_at, true;
END $$;

-- 6.2 Rate limit (0 = permitido; >0 = segundos a esperar). Janela fixa simples.
CREATE FUNCTION app.consume_rate_limit(p_scope text, p_key bytea, p_window_seconds integer, p_max integer)
RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, app AS $$
DECLARE
  v_start timestamptz := to_timestamp(floor(extract(epoch FROM now()) / p_window_seconds) * p_window_seconds);
  v_hits integer;
BEGIN
  INSERT INTO app.rate_limit_buckets AS b (scope, key_hash, window_start, hits)
  VALUES (p_scope, p_key, v_start, 1)
  ON CONFLICT (scope, key_hash, window_start) DO UPDATE SET hits = b.hits + 1
  RETURNING b.hits INTO v_hits;
  IF v_hits > p_max THEN
    RETURN GREATEST(1, ceil(extract(epoch FROM (v_start + make_interval(secs => p_window_seconds) - now())))::integer);
  END IF;
  RETURN 0;
END $$;

-- 6.3 Mudança de estado: UPDATE + histórico atómicos. A matriz de transições e o papel do utilizador
-- são validados na aplicação (P16 pendente); aqui garante-se atomicidade e coerência (CHECK de estado).
CREATE FUNCTION app.change_submission_status(p_submission uuid, p_to text, p_actor uuid)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, app AS $$
DECLARE v_from text;
BEGIN
  SELECT s.status INTO v_from FROM app.submissions s WHERE s.id = p_submission FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'submissão inexistente'; END IF;
  IF v_from = p_to THEN RETURN; END IF;
  UPDATE app.submissions SET status = p_to, updated_at = now() WHERE id = p_submission;
  INSERT INTO app.submission_status_history (submission_id, from_status, to_status, actor_id)
  VALUES (p_submission, v_from, p_to, p_actor);
END $$;

-- 6.4 Worker: reclamar notificações (concorrência segura) e fechar o resultado. Sem PII na saída.
CREATE FUNCTION app.claim_notifications(p_limit integer, p_stale interval DEFAULT interval '10 minutes')
RETURNS TABLE (out_notification_id bigint, out_submission_id uuid, out_type text,
               out_submission_created_at timestamptz, out_attempts integer)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, app AS $$
BEGIN
  RETURN QUERY
  WITH due AS (
    SELECT n.id FROM app.notifications n
     WHERE (n.status = 'PENDING' AND n.next_attempt_at <= now())
        OR (n.status = 'SENDING' AND n.locked_at < now() - p_stale)   -- recupera processos que morreram
     ORDER BY n.next_attempt_at
     LIMIT p_limit
     FOR UPDATE SKIP LOCKED
  ), upd AS (
    UPDATE app.notifications n
       SET status = 'SENDING', locked_at = now(), attempts = n.attempts + 1
      FROM due WHERE n.id = due.id
    RETURNING n.id, n.submission_id, n.type, n.attempts
  )
  SELECT u.id, u.submission_id, u.type, s.created_at, u.attempts
    FROM upd u JOIN app.submissions s ON s.id = u.submission_id;
END $$;

CREATE FUNCTION app.finish_notification(p_id bigint, p_ok boolean, p_error text, p_max_attempts integer DEFAULT 8)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, app AS $$
BEGIN
  IF p_ok THEN
    UPDATE app.notifications SET status = 'SENT', sent_at = now(), locked_at = NULL, last_error = NULL WHERE id = p_id;
  ELSE
    UPDATE app.notifications
       SET status = CASE WHEN attempts >= p_max_attempts THEN 'FAILED' ELSE 'PENDING' END,
           next_attempt_at = now() + make_interval(mins => LEAST(power(2, LEAST(attempts, 8))::integer, 240)),
           locked_at = NULL,
           last_error = left(coalesce(p_error, 'erro'), 300)
     WHERE id = p_id;
  END IF;
END $$;

ALTER FUNCTION app.submit_submission(text,text,text,text,text,text,text,text,text,integer,text) OWNER TO asvath_definer;
ALTER FUNCTION app.consume_rate_limit(text,bytea,integer,integer)   OWNER TO asvath_definer;
ALTER FUNCTION app.change_submission_status(uuid,text,uuid)         OWNER TO asvath_definer;
ALTER FUNCTION app.claim_notifications(integer,interval)            OWNER TO asvath_definer;
ALTER FUNCTION app.finish_notification(bigint,boolean,text,integer) OWNER TO asvath_definer;

REVOKE ALL ON FUNCTION app.submit_submission(text,text,text,text,text,text,text,text,text,integer,text) FROM PUBLIC;
REVOKE ALL ON FUNCTION app.consume_rate_limit(text,bytea,integer,integer)   FROM PUBLIC;
REVOKE ALL ON FUNCTION app.change_submission_status(uuid,text,uuid)         FROM PUBLIC;
REVOKE ALL ON FUNCTION app.claim_notifications(integer,interval)            FROM PUBLIC;
REVOKE ALL ON FUNCTION app.finish_notification(bigint,boolean,text,integer) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION app.submit_submission(text,text,text,text,text,text,text,text,text,integer,text) TO asvath_web;
GRANT EXECUTE ON FUNCTION app.consume_rate_limit(text,bytea,integer,integer)   TO asvath_web, asvath_admin;
GRANT EXECUTE ON FUNCTION app.change_submission_status(uuid,text,uuid)         TO asvath_admin;
GRANT EXECUTE ON FUNCTION app.claim_notifications(integer,interval)            TO asvath_worker;
GRANT EXECUTE ON FUNCTION app.finish_notification(bigint,boolean,text,integer) TO asvath_worker;
