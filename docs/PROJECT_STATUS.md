# Estado do projeto — fim da Fase 2 (por aprovar) — atualizado a 04/12/2026

Legenda: Implementado · Parcialmente implementado · Planeado · Bloqueado · Não implementado.

| Área | Estado | Nota |
|---|---|---|
| Fundação (monorepo, tokens, docs) | Implementado | Fase 1, aprovada pelo responsável |
| Site público: início, sobre, áreas, Gráfica, Vinil, portefólio, contactos | Parcialmente implementado | `pnpm check` completo passou em Node 24.12.0 a 04/12/2026 (build com fontes simuladas); E2E Chromium 54/54. *(03/12: build/lint/tsc não executados)* |
| Abertura de 5 s, animações, parallax, transições por fragmentação | Parcialmente implementado | Testadas em Chromium com harness; build/lint/tsc do Next por validar; desempenho não medido |
| Páginas e Heros de Farmácia, Serralharia, Rolote e Higienização (D3-R1) | Parcialmente implementado | Estrutura, Hero e identidade feitos e testados; conteúdo comercial por validar (`docs/DECISIONS.md`) |
| Motion.dev (`motion` 14.14.0) | Parcialmente implementado | Instalado e usado (Reveal, HeroStage, transições, partículas); validação visual e em dispositivos reais por fazer. *(03/12: Bloqueado)* |
| Partículas Three.js/TSL (`three` 0.187.0) e fallbacks | Parcialmente implementado | Cadeia WebGPU → WebGL 2 → Canvas 2D → SVG estático; **WebGPU nativo não verificado**; sem medição em dispositivos reais; ver `docs/PHASE2_REPORT.md` (Adenda III). *(03/12: Bloqueado)* |
| Verificador de dependências (`verify:site`) | Implementado | Lista explícita aprovada; testado com 9 mutações; manifestos = lockfile = instalado |
| Erro de hidratação React #418 nas páginas das áreas | Pendente (pré-existente) | Intermitente (≈ 4–6 %), presente no ZIP original; causa não identificada |
| Tipografia | Parcialmente implementado | Proposta (pendente de aprovação); testes com fontes de recurso |
| Portefólio / galerias | Parcialmente implementado | Estrutura pronta, **vazia** (P6) |
| Preços (catálogo) | Parcialmente implementado | Valores da v0.9; falta confirmar atuais/IVA/variações |
| Formulário integrado (frontend + contrato) | Implementado (frontend) | Sem backend: nunca confirma envio |
| Interface do painel | Parcialmente implementado | Sem dados e sem autenticação (por desenho) |
| Textos legais / privacidade | Bloqueado | Validação jurídica |
| Base de dados, APIs, persistência, email, autenticação, histórico, anti-spam, backups | Planeado | Fase 3 |
| Auditoria Lighthouse/dispositivos reais | Não implementado | Sem rede nem dispositivos |
| Deploy | Não implementado | Exige autorização explícita |

Pendências: P2–P10 (cliente), P12–P17 (decisões). A Fase 2 não resolveu nenhuma; regras provisórias de campos em `FIELD_RULES`.
