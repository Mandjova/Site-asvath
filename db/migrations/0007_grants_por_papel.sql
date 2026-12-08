-- Migração 0007_grants_por_papel
-- Fase 3 · revisão estática feita; AINDA NÃO EXECUTADA contra PostgreSQL (ver docs/FASE-3-TESTES.md)

-- asvath_web: nenhuma tabela. Só EXECUTE de submit_submission e consume_rate_limit (acima).

-- asvath_admin: leitura de submissões/histórico/auditoria; gestão de utilizadores e sessões;
-- INSERT em audit_log e login_attempts. SEM UPDATE/DELETE em audit_log. SEM DDL.
GRANT SELECT                 ON app.submissions, app.submission_status_history, app.notifications TO asvath_admin;
GRANT SELECT, INSERT, UPDATE ON app.admin_users                                                 TO asvath_admin;
GRANT SELECT, INSERT, UPDATE, DELETE ON app.sessions                                            TO asvath_admin;
GRANT SELECT, INSERT         ON app.audit_log, app.login_attempts                               TO asvath_admin;
-- Se «notas internas»/atribuição forem aprovadas, acrescentar UPDATE por COLUNA (assigned_to) ou função.

-- asvath_worker: só as funções; nenhum acesso a tabelas.
-- (a identidade das colunas IDENTITY exige USAGE nas sequências nos papéis que inserem directamente:)
GRANT USAGE ON SEQUENCE app.audit_log_id_seq, app.login_attempts_id_seq TO asvath_admin;

-- Imutabilidade do audit_log e do histórico para as aplicações (os triggers do 0005 são a 2.ª barreira).
REVOKE UPDATE, DELETE, TRUNCATE ON app.audit_log                  FROM asvath_admin, asvath_web, asvath_worker, asvath_definer;
REVOKE UPDATE, DELETE, TRUNCATE ON app.submission_status_history  FROM asvath_admin, asvath_web, asvath_worker;
