# Formulário integrado (D15) — contrato de integração

Estado: **frontend completo; backend inexistente (Fase 3)**. Nada é persistido, enviado por email ou simulado.

## Comportamento atual
- Uma entrada, duas modalidades: `CONTACT_MESSAGE` e `QUOTE_REQUEST`. Campos adaptados; mudar de modalidade nunca envia nem apaga dados.
- Validação no browser (`src/lib/submission/contract.ts`), resumo de erros com foco no primeiro campo inválido.
- Protecção contra submissões acidentais: bloqueio de duplo envio, honeypot oculto. **Não substitui P17.**
- Sem `NEXT_PUBLIC_SUBMISSIONS_ENDPOINT`: mostra o aviso «o envio ainda não está ativo» e, ao submeter, «**não foi enviado
  nem guardado**», mantém os dados e oferece telefone, WhatsApp e email. Não faz nenhum pedido de rede e nunca mostra sucesso.
- Anexos: não aceites (P14).

## Regras de campos — PROVISÓRIAS
Centralizadas em `FIELD_RULES` e `LIMITS`. Mensagem: nome, telefone ou email, mensagem. Orçamento: nome, telefone ou email,
tipo de serviço; medidas, quantidade (inteiro 1–100000), prazo e detalhes opcionais. A v0.9 não define obrigatoriedade final.

## Pedido (`SubmissionPayload`)
```json
{ "clientSubmissionId": "uuid (reutilizado em novas tentativas → idempotência)",
  "category": "CONTACT_MESSAGE | QUOTE_REQUEST", "name": "…", "phone": "…", "email": "…",
  "serviceInterest": "GRAFICA|VINIL|OTHER (só mensagem)", "message": "…",
  "quote": { "serviceType": "LONA|VINIL|VINIL_FOSCO|VINIL_PERFURADO|APLICACAO_VINIL|OTHER", "measures": "…", "quantity": 4, "deadline": "…" },
  "website": "" }
```
## Respostas esperadas do servidor
| Estado | Corpo | Interface |
|---|---|---|
| **201** | `{ id, category, receivedAt }` completo | único caso com sucesso (só **depois** da gravação) |
| 422 | `{ errors: { campo: mensagem } }` | mostra erros do servidor |
| 429 | opcional `Retry-After` | falha com pedido de espera |
| qualquer outro (200, 202, 5xx, rede) | — | «não foi possível registar»; **nunca** sucesso |

O servidor deve repetir toda a validação, tratar o honeypot, usar `clientSubmissionId` para idempotência e gravar antes de
notificar. Falha de email nunca altera a resposta nem apaga o registo. Tudo isto está coberto por testes do lado do cliente
(`contract.test.ts`, e2e com endpoint simulado).
