# FASE 3 — DECISÕES RESERVADAS AO PROPRIETÁRIO

> **PRELIMINAR · 08/12/2026.** Nenhuma destas decisões foi tomada nem presumida. As «opções recomendadas» são **propostas técnicas** para o proprietário aceitar, alterar ou rejeitar. Não se indicam preços: os custos têm de ser confirmados com cada fornecedor.
> Base oficial: `ASVATH-SITE-fase2-auditoria-final.zip`. A Fase 3 continua **bloqueada** até à aprovação formal da Fase 2 e à autorização expressa.

## Quadro-resumo

| # | Decisão | Urgência | Bloqueia |
|---|---|---|---|
| 0 | Aprovar a Fase 2, autorizar a Fase 3, commit/tag de recuperação (F-08) | **Bloqueio geral** | Tudo |
| 1 | Alojamento e região | Alta | Rate limit, worker, deploy, ligações à BD |
| 2 | Domínio e DNS | Alta | Email, HTTPS/HSTS, cookies, URLs públicas |
| 3 | Fornecedor e remetente de email | Alta | Envio de notificações |
| 4 | Destinatários das notificações | Alta | Envio de notificações |
| 5 | Mecanismo de autenticação | Alta | Login, sessões, painel |
| 6 | Recuperação de acesso e 2FA | Média | Fluxo de acesso |
| 7 | Estados e transições (mensagens e orçamentos) | Alta | Painel, constraints de estado |
| 8 | Retenção e eliminação de dados | Média | Limpeza, privacidade |
| 9 | Política de anexos | Baixa | Módulo de ficheiros |
| 10 | Regras finais dos campos do formulário | Média | Validação (servidor e BD) |
| 11 | Primeiro administrador | Média | Arranque do painel |
| 12 | Política de logs | Média | Auditoria, privacidade |
| 13 | Textos legais e privacidade | Alta (antes de publicar) | Publicação |
| 14 | Alteração do âmbito (faturação, catálogos, preços na BD, notas internas, gestão de utilizadores) | Média | Esquema |
| 15 | Dependências externas relevantes | Média | Etapas B–D |

Decisões já tomadas pelas orientações, para confirmar: preços permanecem **em código**; **sem** faturação nem catálogos editáveis; anexos **desactivados** por omissão.

---

## 0. Aprovação da Fase 2, autorização e ponto de recuperação
- **Decidir:** aprovar a Fase 2 (após as decisões do Agente 1: F-01 Rolote→Restaurante, F-02 paleta da Gráfica, F-03/F-04/F-05 correcções, F-08 commit) e autorizar o início da Fase 3.
- **Porquê:** sem commit/tag não há ponto de recuperação (o ZIP oficial não tem `.git`; 54 alterações por guardar).
- **Bloqueia:** toda a implementação.
- **Recomendação:** commit + tag da Fase 2 aprovada, num repositório que eu possa receber; Fase 3 em branch própria.
- **Impacto:** sem custo; reduz risco de perda e de conflitos entre agentes.

## 1. Alojamento e região
- **Porquê:** define se o rate limit e o worker podem viver em memória/processo, como se agenda o worker e como se ligam à Neon.
- **Bloqueia:** rate limiting definitivo, worker, deploy, estratégia de ligação.
- **Recomendação técnica:** alojamento compatível com Next.js (Node 24), com **tarefas agendadas** e variáveis de ambiente seguras, e **região próxima da região Neon** para reduzir latência. Região concreta a decidir com o proprietário.
- **Impacto:** custo recorrente; serverless exige rate limit em BD e atenção a *cold starts*; servidor persistente simplifica workers mas exige manutenção. Escolha final **não** é minha.

## 2. Domínio e DNS
- **Porquê:** o email público é um Gmail provisório (P5); sem domínio próprio não há SPF/DKIM/DMARC, HTTPS definitivo, `Secure` cookies fiáveis nem HSTS.
- **Bloqueia:** envio profissional, HSTS, URLs do painel nas notificações, `NEXT_PUBLIC_SITE_URL` correcto.
- **Recomendação:** domínio próprio, painel num subdomínio separado (ex.: `admin.` — nome a decidir), com HTTPS obrigatório.
- **Impacto:** custo anual de domínio; melhora segurança e entregabilidade.

## 3. Fornecedor e remetente de email
- **Porquê:** não se pode inventar fornecedor, credenciais nem remetente.
- **Bloqueia:** envio real (a outbox e o worker são implementáveis sem isto, mas o envio fica **BLOQUEADO POR DEPENDÊNCIA EXTERNA**).
- **Recomendação:** serviço transaccional com API/SMTP, domínio de envio verificado (SPF/DKIM/DMARC). Fornecedor a decidir pelo proprietário (custo, região, limites).
- **Impacto:** custo por volume (provavelmente baixo); manutenção mínima; dependência externa de disponibilidade.

## 4. Destinatários das notificações
- **Porquê:** quem recebe o quê (mensagens vs. orçamentos) é decisão empresarial.
- **Bloqueia:** envio.
- **Recomendação:** lista configurável por variável de ambiente, **mínimo de dados no email** (categoria, id, data/hora, ligação ao painel).
- **Impacto:** nenhum custo; privacidade melhorada por minimização.

## 5. Mecanismo de autenticação
- **Porquê:** é a barreira de acesso a dados pessoais de clientes.
- **Bloqueia:** login, sessões, ligação do painel a dados.
- **Recomendação:** credenciais próprias + sessões em BD (token de 256 bits, só o hash guardado), hash **Argon2id** (ou alternativa se o alojamento não o suportar), cookies `HttpOnly/Secure/SameSite`, CSRF, limite de tentativas. Alternativa: biblioteca de autenticação (**dependência nova a aprovar**).
- **Impacto:** a opção própria tem superfície pequena mas exige testes rigorosos; biblioteca reduz código, aumenta dependências e actualizações.

## 6. Recuperação de acesso e 2FA
- **Porquê:** perder o acesso de administrador bloqueia o negócio; 2FA reduz risco de roubo de conta.
- **Bloqueia:** fluxos de recuperação e de segundo factor.
- **Recomendação:** recuperação por **redefinição feita por outro ADMIN** (sem email) numa 1.ª versão; **2FA (TOTP) recomendado para o papel ADMIN**.
- **Impacto:** TOTP adiciona complexidade e dependência; sem 2FA o risco de comprometer contas é maior.

## 7. Estados e transições
- **Porquê:** só existem estados **propostos** (`apps/admin/src/lib/model.ts`); não há matriz de transições aprovada.
- **Bloqueia:** painel de gestão, validação de transições, CHECK de estados na BD (rascunho assume os propostos).
- **Recomendação:** aprovar os estados propostos (mensagens: Nova, Em análise, Respondida, Arquivada, Spam; orçamentos: Recebido … Cancelado) e indicar as transições permitidas.
- **Impacto:** alterar estados depois exige migração; decidir cedo evita retrabalho.

## 8. Retenção e eliminação de dados
- **Porquê:** dados pessoais (nome, telefone, email, mensagem) não devem ser guardados indefinidamente sem finalidade.
- **Bloqueia:** jobs de limpeza, anonimização, texto de privacidade.
- **Recomendação:** o proprietário define prazos por categoria e se se elimina ou anonimiza; sugestão técnica: anonimização em vez de apagar quando houver histórico associado.
- **Impacto:** reduz risco e custo de armazenamento; exige tarefa agendada. Prazos exactos dependem de validação jurídica.

## 9. Política de anexos
- **Porquê:** ficheiros recebidos são um vector de ataque e de dados pessoais.
- **Bloqueia:** módulo de ficheiros.
- **Recomendação:** **manter desactivado** na versão inicial (estado actual do contrato).
- **Impacto:** activá-los exige armazenamento privado, validação de conteúdo, limites, retenção e custos adicionais.

## 10. Regras finais dos campos
- **Porquê:** `FIELD_RULES`/`LIMITS` são provisórios; o servidor e a BD vão impor as regras.
- **Bloqueia:** validação final e CHECKs.
- **Recomendação:** confirmar as regras provisórias actuais (mensagem: nome + telefone ou email + mensagem; orçamento: nome + telefone ou email + tipo de serviço) e limites de tamanho.
- **Impacto:** mudar regras depois obriga a migração e a alteração do contrato (ficheiro partilhado com a Fase 2).

## 11. Primeiro administrador
- **Porquê:** não pode haver credenciais fixas no código.
- **Bloqueia:** arranque do painel.
- **Recomendação:** o proprietário indica quem é; criação por **procedimento único de linha de comandos**, palavra-passe pedida interactivamente e registada na auditoria.
- **Impacto:** nenhum custo; exige um momento de configuração controlado.

## 12. Política de logs
- **Porquê:** logs podem expor dados pessoais; auditoria é também requisito de segurança.
- **Bloqueia:** eventos a registar e retenção.
- **Recomendação:** registar login/logout, falhas de login, mudanças de estado, gestão de utilizadores; **nunca** palavras-passe, tokens ou IP em claro (apenas hash com segredo).
- **Impacto:** pequena sobrecarga de armazenamento; melhora rastreabilidade.

## 13. Textos legais e privacidade
- **Porquê:** o formulário recolhe dados pessoais; não se declara conformidade sem validação jurídica.
- **Bloqueia:** **publicação** (não o desenvolvimento).
- **Recomendação:** a empresa envia os textos validados por jurista; eu limito-me a integrá-los e a documentar os pontos técnicos (dados recolhidos, finalidade, retenção, subcontratantes como alojamento e email).
- **Impacto:** risco legal se omitido; o custo é jurídico, não técnico.

## 14. Alteração do âmbito
- **Porquê:** o primeiro superprompt mencionava faturação, catálogos e workers genéricos; o âmbito aprovado não os inclui. Também estão por decidir: notas internas, atribuição de responsável, gestão de utilizadores pelo painel, preços na BD.
- **Bloqueia:** esquema e painel nessas funções.
- **Recomendação:** **fora do âmbito** faturação e catálogos; preços em código; gestão de utilizadores e notas internas só se o proprietário as quiser.
- **Impacto:** cada módulo extra aumenta superfície de ataque, testes e manutenção.

## 15. Dependências externas relevantes
- **Porquê:** `verify:site` impõe lista fechada de dependências; cada nova exige edição desse verificador e registo em `DECISIONS.md`.
- **Bloqueia:** Etapas B–D conforme a dependência.
- **Recomendação:** pedir aprovação apenas do **mínimo**: driver PostgreSQL, biblioteca de hash de palavras-passe (se o runtime não tiver), cliente do fornecedor de email e (opcional) validação de esquemas. Sem ORM.
- **Impacto:** cada dependência traz custo de actualização e de segurança; versões fixas.

---

## O que posso fazer **sem** nenhuma destas decisões (após autorização)
Esquema, migrações e papéis de BD; função de submissão idempotente; validação no servidor; endpoint `POST /api/submissions`; ligação do formulário; autenticação base (com a opção recomendada, se aprovada); painel com dados reais; outbox e worker (sem envio real); rate limiting em BD; auditoria; CSP em *Report-Only*; testes; documentação; teste de restauro em ambiente de desenvolvimento.

## O que fica BLOQUEADO POR DEPENDÊNCIA EXTERNA enquanto faltar decisão
Envio real de email (3, 4, 2); deploy e agendamento do worker (1); HSTS e URLs finais (2); texto de privacidade (13); prazos de retenção (8).
