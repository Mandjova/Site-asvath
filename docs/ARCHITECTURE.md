# Arquitetura — fundação

Estado: fundação escrita, **não verificada por build** (ver PHASE1_REPORT).

## Aplicações

- `apps/web` — site público. Não executa operações administrativas.
- `apps/admin` — painel. Cabeçalhos `X-Robots-Tag: noindex, nofollow` e `Cache-Control: no-store`.
  Autenticação e autorização: **pendentes (P12)**; serão implementadas e testadas na Fase 3.
- `packages/design-tokens` — fonte única das paletas. Consumido como TypeScript (sem passo de build)
  via `transpilePackages`. Não contém segredos.

As duas aplicações não partilham segredos nem sessões. Ter interfaces separadas não substitui autenticação,
autorização e validação no servidor (Fase 3).

## Decisões técnicas da Fase 1

1. Monorepo pnpm com `apps/*` e `packages/*`. Sem microserviços.
2. Next.js 15 (App Router), React 19, TypeScript estrito. Versões em intervalos `^`; o `pnpm-lock.yaml`
   é gerado no primeiro `pnpm install` e deve ser versionado.
3. Motion e Lucide React (stack de referência) serão adicionados à `apps/web` na Fase 2, quando forem usados. *(Atualização 04/12/2026: `motion` 14.14.0, `three` 0.187.0 e `@types/three` 0.187.0 foram adicionados só a `apps/web`; Lucide não foi adicionado.)*
4. Cabeçalhos básicos de segurança em ambas as apps. CSP estrita fica para a Fase 3 (requer nonces e testes).
5. Variáveis de ambiente por aplicação (`apps/*/.env.example`), porque o Next.js lê `.env` dentro de cada app.
6. Escolha de ORM/driver e ferramenta de migrações **não decidida**; a decidir na Fase 3 com o modelo validado.
7. Ficheiros `public/` e imagens do cliente **não** foram copiados: dependem de P6 (direitos) e P9 (vetorial).

## Fluxo D15 (planeado para a Fase 3)

Formulário → validação no servidor → PostgreSQL/Neon (fonte de verdade) → confirmação ao cliente →
painel → notificação por email. Falha de email nunca elimina o registo. Transactional Outbox será
avaliado na Fase 3 conforme a complexidade real.

## Proposta (não aprovada)

Papéis de base de dados distintos: site público com permissão mínima de inserção; painel com leitura e
atualização. Reforça a fronteira de segurança entre as apps.


## Fase 2 — frontend (acrescentado)

**Web (`apps/web/src`)**: `app/` (rotas `/`, `/sobre`, `/areas`, `/grafica`, `/vinil`, `/portfolio`, `/contactos`, 404, erro, carregamento,
`sitemap`, `robots`), `components/` (cabeçalho com mega menu e menu móvel, rodapé, abertura, Hero, formulário, preços, galeria, pictogramas),
`lib/` (dados empresariais, catálogo, portefólio, metadata, **contrato do formulário** e transporte), `styles/` (base, layout, secções,
formulário, movimento). Componentes de servidor por omissão; cliente apenas onde há interação (`SiteHeader`, `Intro`, `Reveal`, `HeroStage`,
`IntegratedForm`).

**Admin (`apps/admin/src`)**: casca (`AdminShell`), painel, caixa de entrada com filtros (`InboxView`) e detalhe `/inbox/[id]`.
Sem dados, sem autenticação, com aviso permanente. O `lib/model.ts` guarda categorias e estados **propostos** (P16).

**Decisões** *(histórico, 03/12/2026; atualizado abaixo)*: nenhuma dependência nova (CSS + APIs do browser em vez de Motion/Lucide; ícones SVG próprios); dados empresariais numa única
fonte (`lib/site.ts`); `searchParams` assíncrono (Next 15) em `/contactos` e `/inbox`; o contrato do formulário vive em `apps/web/src/lib/submission`
e deverá passar para um pacote partilhado quando o backend o consumir (Fase 3).

### Typecheck e testes do pacote `design-tokens`

`packages/design-tokens/tsconfig.json` exclui `src/**/*.test.ts`. Os testes usam `node:test` e `node:assert`, que precisam de `@types/node`;
essa dependência só existe em `apps/web` e `apps/admin` (o pnpm não a partilha) e o pacote é uma biblioteca de tokens sem código Node. Os testes
continuam a correr em `pnpm test` (`node --test`, com type stripping) mas **não são verificados por tipos** neste pacote. Para os verificar, adicionar
`@types/node` como devDependency do pacote (`pnpm --filter @asvath/design-tokens add -D @types/node`, o que atualiza o lockfile) e remover o `exclude`.
Os testes em `apps/web` são verificados por tipos porque essa app declara `@types/node`.

## Versão de Node

**Baseline: Node 24 LTS (`>=24.12.0`, `.nvmrc` = 24).**

| Facto | Fonte |
|---|---|
| Node 20 em fim de vida (abril de 2026); Node 22 e 24 em LTS; Node 26 entra em LTS em outubro de 2026 | calendário de lançamentos em nodejs.org |
| Os testes correm com `node --test` sobre ficheiros `.ts` (type stripping): ativo por omissão desde 22.18 / 23.6; **estável (sem aviso experimental) desde 24.12 / 25.2** | documentação «Modules: TypeScript» do Node |
| Next.js 15 exige Node ≥ 18.18, logo 24 e 26 são abrangidos | requisitos do Next.js 15 |

Decisão: antes constava `>=20.11`, o que estava incorreto — Node 20 não executa os testes (sem type stripping) e está em fim de vida. Passou a `>=24.12.0` para
que os testes corram sem avisos experimentais e para ficar dentro da janela de suporte até abril de 2028 (24) em vez de 22 (que entra em fim de vida em abril de 2027).
Node 26 também cumpre o requisito.

Estado da validação *(histórico)*: o `pnpm check` completo foi executado pelo responsável em Node 26; os testes unitários, `verify`, `verify:site` e os testes de browser foram executados
em Node 22.23 durante o desenvolvimento. **O `pnpm check` em Node 24 ainda não foi executado** *(histórico; executado e aprovado em Node 24.12.0 a 04/12/2026, sem avisos de engine)*.

Pontos de atenção: `@types/node` está em `^22` nas apps (alinhar com o baseline exigiria `^24` e atualizar o lockfile); o aviso `MODULE_TYPELESS_PACKAGE_JSON` dos testes era cosmético
(os pacotes não declaravam `"type": "module"`) *(resolvido a 04/12/2026: `"type": "module"` em `apps/web` e `packages/design-tokens`)*.


## Fase 2 — Motion e partículas (acrescentado a 04/12/2026)
**Dependências (só `apps/web`, versões fixas):** `motion` 14.14.0, `three` 0.187.0, `@types/three` 0.187.0. `apps/admin` e `packages/*` não as usam (imposto por `verify:site`).
**Motion:** `components/MotionProvider.tsx` (LazyMotion, `reducedMotion="user"`), `Reveal`, `HeroStage`, `PageTransitions`.
**Partículas:** `lib/particles/` (puro e testável: `config` — capacidades, classes de dispositivo, cadeia de backends, `tslPlan`; `layouts` — composições determinísticas; `simulate` — modelo de movimento único) e
`components/particles/` (`ParticleField` — contentor, deteção e SVG estático; `ParticleCanvas` — ciclo de vida, Motion, observadores; `tsl.ts` — `three/webgpu` + `three/tsl`; `canvas2d.ts` — fallback).
**Regras:** `three` só por `import()` dinâmico de `three/webgpu` e `three/tsl` dentro de `tsl.ts` (nunca no servidor nem no bundle inicial); cores só das paletas oficiais de `@asvath/design-tokens`;
o renderer recebe o backend pedido pela cadeia e rejeita outro; transições nunca bloqueiam nem duplicam a navegação. Ver `docs/MOTION_AND_INTRO.md` e `docs/PHASE2_REPORT.md` (Adenda III).
