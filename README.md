    # ASVATH — Website e ecossistema digital

Monorepo pnpm do portal corporativo ASVATH (Namibe, Angola) e da aplicação administrativa.
Identidade: **Architecture of Possibilities**.

## Estrutura

| Caminho | Função |
|---|---|
| `apps/web` | Website público (Next.js, porta 3000) |
| `apps/admin` | Painel administrativo (Next.js, porta 3001), fronteira de segurança própria |
| `packages/design-tokens` | Paletas oficiais, tokens CSS e utilitário de contraste |
| `docs/` | Arquitetura, sistema visual, contrato do formulário, direitos de assets, estado e relatórios das fases |
| `scripts/` | Verificação offline da fundação |

## Requisitos

- Node.js ≥ 24.12 (LTS; ver `.nvmrc`). Os testes usam o *type stripping* nativo do Node, estável a partir de 24.12; Node 20 já não é suportado (fim de vida em abril de 2026)
- pnpm 9.15 (`corepack enable` ou `npm i -g pnpm@9.15.0`)
- Docker (opcional, só para PostgreSQL local)

## Instalação e desenvolvimento

```powershell
pnpm install
copy apps\web\.env.example apps\web\.env.local
copy apps\admin\.env.example apps\admin\.env.local
pnpm dev            # web em :3000 e admin em :3001
```

Base de dados local (opcional, só a partir da Fase 3): `copy .env.example .env` e `pnpm db:up`.

## Verificações

```powershell
pnpm verify      # fundação: estrutura, HEX oficiais, contraste, segredos
pnpm verify:site # Fase 2: rotas, links, cores, movimento, dados proibidos, dependências
pnpm test        # testes unitários (contrato do formulário, preços, contraste)
pnpm lint
pnpm typecheck
pnpm build
pnpm check       # todas as anteriores
```

## Regras que não podem ser quebradas

- Nunca versionar `.env*` reais nem `catalogo.pdf` (contém coordenadas bancárias, P8).
- Não alterar os HEX das paletas oficiais sem autorização.
- Farmácia, Serralharia, Rolote e Higienização Profissional têm página própria (D3-R1), mas sem conteúdo comercial até validação do cliente: nunca inventar serviços, preços, certificações ou promessas (`docs/DECISIONS.md`).
- Sem deploy em produção sem autorização explícita.

## Documentação

- Estado: `docs/PROJECT_STATUS.md` · Relatórios: `docs/PHASE1_REPORT.md`, `docs/PHASE2_REPORT.md`
- Arquitetura: `docs/ARCHITECTURE.md` · Modelo de dados conceptual: `docs/DATABASE_CONCEPT.md`
- Sistema visual e movimento: `docs/DESIGN_SYSTEM.md` · Formulário: `docs/FORM_CONTRACT.md`
- Imagens e autorizações: `docs/ASSETS_AND_RIGHTS.md`

## Notas de execução (Fase 2)

- `next/font/google` descarrega as fontes no build: o primeiro `pnpm build` precisa de rede.
- O formulário não envia nada até existir backend (`NEXT_PUBLIC_SUBMISSIONS_ENDPOINT`, Fase 3).
- O painel é só interface: sem autenticação nem dados. Não o publicar na Internet.
