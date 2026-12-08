# Fase 3 — Autenticação e autorização (o que está implementado)

Mecanismo: **provisório** (P12 por aprovar). Hash **scrypt** (`node:crypto`), mantido até decisão do proprietário.

## Fluxo
1. `/login` (Server Action): normaliza o email; limita por IP (20/15 min) e por email (5/15 min) com `app.consume_rate_limit` (chaves = HMAC com `AUTH_SECRET`, nunca IP/email em claro); verifica a palavra-passe (utilizador inexistente/inactivo gasta o mesmo tempo); resposta única «Credenciais inválidas».
2. Sucesso: token aleatório de 256 bits → cookie `__Host-asvath_session` (`HttpOnly; Secure; SameSite=Strict; Path=/`; em HTTP local sem prefixo nem `Secure`); na BD só o **SHA-256** do token. Duração absoluta 12 h, inactividade 2 h (valores propostos). Hash antigo/fraco é migrado no login.
3. Cada página, acção e rota volta a validar a sessão **no servidor** (`requireSession`); o middleware é só uma barreira barata (sem cookie → `/login`).
4. Mutações (estado, terminar sessão): token CSRF por HMAC da sessão + verificação de origem do Next.
5. Terminar sessão revoga a sessão na BD e limpa o cookie. Falha da BD ou `AUTH_SECRET` ausente/fraco (<32) ⇒ sem sessão.
6. Eventos auditados (sem dados sensíveis): `LOGIN_SUCCESS`, `LOGIN_FAILURE`, `LOGIN_THROTTLED`, `LOGOUT`, `SUBMISSION_STATUS_CHANGED`, `ADMIN_BOOTSTRAPPED`.

## Papéis (PROPOSTA; matriz por aprovar)
`ADMIN` (tudo), `OPERATOR` (ler e alterar estados), `READER` (ler). Verificado em `requireSession(capacidade)` e nas acções.

## Primeiro administrador
`node scripts/admin/create-first-admin.ts --email … --name "…"` em terminal interactivo: a palavra-passe é pedida sem eco (nunca por argumento/ambiente/ficheiro), ≥12 caracteres, só o hash é guardado, regista auditoria, recusa se já houver administrador activo.

## Estado dos testes
Unidade (executados): hash, tokens, expiração, CSRF, cookies, permissões, serviço de login/sessão/logout com armazenamento simulado, bootstrap. **Não executados:** contra PostgreSQL, em servidor Next real, e2e de browser.

## Fora do âmbito até decisão
Recuperação de acesso e 2FA (decisão 6), gestão de utilizadores pelo painel (decisão 14), Argon2id (não verificável no Node 22 desta sessão).
