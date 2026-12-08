# Fase 3 — Segurança (estado real)

| Controlo | Estado |
|---|---|
| SQL parametrizado em todo o código novo; consultas de listagem com valores só em parâmetros; `ILIKE` com wildcards escapados | Implementado · testado (unidade) |
| Validação servidor do formulário (tipos, chaves desconhecidas, NFC, controlos/bidi, tamanhos) | Implementado · testado (unidade) |
| Honeypot, origem (`Sec-Fetch-Site`/`Origin`), tipo de conteúdo, limite de corpo, rate limit por HMAC do IP | Implementado · testado com BD simulada |
| Idempotência e «nunca 201 sem gravação» | Implementado · lógica testada; **SQL não executado** |
| XSS: conteúdo de clientes só como texto (React); sem `dangerouslySetInnerHTML` com dados | Implementado; sem teste de browser |
| Autenticação, sessões, CSRF, cookies, permissões | Implementado · unidade testada; integração **não executada** |
| Papéis de BD, `REVOKE`, `SECURITY DEFINER`, auditoria imutável | Implementado em SQL · testes escritos (`db/tests`) · **não executados** |
| CSP | **Report-Only** (não bloqueia) + `/api/csp-report`; política estrita com nonce/hash **não implementada** (impacto de desempenho/visual por avaliar) |
| Permissions-Policy | Implementado (enforcing) |
| HSTS | **Não** implementado: requer HTTPS e domínio confirmados |
| Segredos | Só em ambiente; `.env.example` sem valores; os verificadores do projecto passam |
| Auditoria de dependências, SAST, testes de penetração | **Não executados** |

## Limitações conhecidas
- `TRUSTED_IP_HEADER`/IP real dependem do alojamento (D-02): sem isso todos partilham um balde de limite.
- `script-src 'unsafe-inline'` no modo Report-Only (ver comentário em `next.config.ts`).
- Painel: leituras de detalhe não são auditadas (política de logs, decisão 12, por aprovar).
- Retenção/eliminação de dados (decisão 8) e textos de privacidade (decisão 13): pendentes.
