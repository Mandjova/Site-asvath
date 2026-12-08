# Registo de decisões (extrato relevante para o código)

Fonte original: pacote documental v0.9 (`decisoes/DECISIONS.md`, não incluído no repositório por conter dados internos).
Uma decisão confirmada só muda com confirmação explícita do responsável.

## D2 — Preços (CONFIRMADA, inalterada)
Preços públicos. No repositório existe apenas o catálogo da Gráfica (`apps/web/src/lib/services.ts`). Valores por confirmar antes do lançamento.

## D3 — Serviços publicados (versão original, 01/12/2026)
> Apenas Gráfica e Aplicação de vinil. Farmácia, Serralharia e Rolote ficam fora da v1 comercial.

## D3-R1 — Atualização formal do âmbito (CONFIRMADA, 03/12/2026) — substitui D3
Aprovada pelo responsável pelo projeto, na atualização formal do âmbito da Fase 2.

1. Passam a existir **quatro páginas completas**, cada uma com Hero próprio e identidade visual diferenciada: **Farmácia, Serralharia, Rolote e Higienização Profissional**
   (`/farmacia`, `/serralharia`, `/rolote`, `/higienizacao`). **Gráfica** e **Aplicação de vinil** mantêm-se.
2. Respeitam-se rigorosamente as paletas oficiais, incluindo a de Higienização Profissional (#123B4A, #39AAA8, #DDF1EE, #FFFFFF).
3. **Não está aprovado nenhum conteúdo comercial das quatro novas áreas**: sem preços, produtos, serviços detalhados, certificações, testemunhos, promessas,
   fotografias ou informação institucional específica. As páginas usam apenas informação factual da empresa (morada, horário, contactos) e estruturas
   «Por publicar» (serviços, catálogo e preços, trabalhos). `verify:site` e os testes impedem preços, promessas e certificações nessas páginas.
4. D2 mantém-se: só existe tabela de preços para a Gráfica.

### O que depende de validação (D3-R1)
| Item | Estado |
|---|---|
| Serviços, catálogo, preços e galeria de cada uma das quatro áreas | PENDENTE — cliente |
| Texto institucional de cada área (além da frase de identidade visual) | PENDENTE — cliente |
| Opções do formulário («serviço pretendido» / «tipo de serviço») para as novas áreas | PENDENTE — não alteradas até haver serviços confirmados |
| Imagens e direitos (P6) | PENDENTE — cliente |
| Contactos próprios (se existirem) para cada área | PENDENTE — cliente |


## D4 — Motion e Three.js/TSL aprovados e implementados (04/12/2026)
1. Aprovados **apenas em `apps/web`**: `motion@14.14.0`, `three@0.187.0`, `@types/three@0.187.0` (versões fixas). Nada novo em `apps/admin` nem `packages/*`.
2. `verify:site` passa a lista explícita (manifesto = lockfile = instalado); `framer-motion`, `@react-three/*` e `import "three"` continuam proibidos.
3. Partículas: TSL só em vertex (sem compute) para correr igual em WebGPU e WebGL 2; Canvas 2D e SVG como fallbacks; nenhuma cor fora das paletas oficiais.
4. `"type": "module"` em `apps/web` e `packages/design-tokens` para eliminar `MODULE_TYPELESS_PACKAGE_JSON`.
5. Fase 2 continua **aberta**; a Fase 3 não foi iniciada.


## D5 — Fase 3 autorizada e base oficial (08/12/2026)
1. O proprietário autorizou formalmente o início da Fase 3 e indicou como base oficial `ASVATH-SITE-fase2-auditoria-final.zip`.
2. Ponto de recuperação: tag `fase-2-base-validada`; trabalho em branch `fase-3`. O ZIP não tinha `.git`: a reconciliação com o repositório remoto é uma pendência.
3. Sem novas dependências nesta etapa. Pendente de instalação com rede (decisão 15): driver PostgreSQL `pg`. Hash de palavras-passe: `node:crypto` scrypt (Argon2id não verificado no runtime de desenvolvimento).
4. Preços permanecem em código; sem faturação, catálogos nem anexos. Estados de submissão: os propostos em `apps/admin/src/lib/model.ts` (P16 por aprovar).
