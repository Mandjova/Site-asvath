# Modelo de dados conceptual

Estado: **conceptual, sem SQL nem migrações**. Será validado e implementado na Fase 3.
A base de dados é a fonte de verdade. Dados de clientes são CONFIDENCIAIS.

## Entidades

**submission** (mensagens e pedidos, D15)
- `id` (identificador único), `category` (`CONTACT_MESSAGE` | `QUOTE_REQUEST`), `status`, `created_at`, `updated_at`
- Comuns: nome, telefone, email, serviço pretendido, mensagem
- Orçamento: tipo de serviço, medidas, quantidade, prazo pretendido
- Decisão a tomar na Fase 3: tabela única com detalhes de orçamento anulados para mensagens, ou tabela de detalhes 1:1

**submission_status_history**: submissão, estado anterior e novo, autor, data/hora.

**notification**: submissão, categoria, estado de envio, tentativas, último erro (sem dados pessoais), datas.
Suporta reenvio controlado e idempotência.

**price**: serviço, valor, moeda (Kz), data de atualização, publicado/oculto. Valores ainda sujeitos a confirmação.

**Administradores/sessões**: BLOQUEADO até P12.

## Não modelado por falta de decisão

- Valores dos estados (P16): mensagem e orçamento são apenas propostas na v0.9.
- Anexos (P14), retenção e eliminação (P13).
- Fornecedor de email (P15), anti-spam (P17).

## Neon

Preparação: `DATABASE_URL` por aplicação em `.env.local`; PostgreSQL 17 local via `docker-compose.yml`.
Nenhuma chave Neon no frontend.
