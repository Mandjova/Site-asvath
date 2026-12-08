/**
 * Worker da outbox de notificações (lógica testável, sem fornecedor de email).
 * O fornecedor, o remetente e os destinatários NÃO estão aprovados: nada é inventado. Sem configuração o
 * worker recusa-se a reclamar notificações (ficam PENDING, sem gastar tentativas).
 */
export interface Claimed { notificationId: number; submissionId: string; type: string; submissionCreatedAt: Date; attempts: number }
export interface OutgoingEmail { to: string[]; subject: string; text: string }
export interface EmailSender { send(msg: OutgoingEmail): Promise<void> }
export interface WorkerStore {
  claim(limit: number): Promise<Claimed[]>;
  finish(notificationId: number, ok: boolean, error: string | null): Promise<void>;
}

export class NotConfiguredError extends Error {}

const TITLES: Record<string, string> = {
  NEW_CONTACT_MESSAGE: "Nova mensagem de contacto",
  NEW_QUOTE_REQUEST: "Novo pedido de orçamento",
};

/** Só dados necessários: categoria, referência, data/hora e ligação ao painel. Nenhum dado pessoal. */
export function composeEmail(n: Claimed, adminBaseUrl: string): { subject: string; text: string } {
  const title = TITLES[n.type] ?? "Nova submissão";
  const when = new Intl.DateTimeFormat("pt-PT", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Luanda" }).format(n.submissionCreatedAt);
  const link = `${adminBaseUrl.replace(/\/+$/, "")}/inbox/${n.submissionId}`;
  return {
    subject: `[ASVATH] ${title}`,
    text: [`${title}`, `Referência: ${n.submissionId}`, `Recebida em: ${when} (Luanda)`, `Abrir no painel (requer início de sessão): ${link}`].join("\n"),
  };
}

/** Código técnico seguro (nunca a mensagem do erro, que pode conter endereços). */
export function safeError(e: unknown): string {
  const code = typeof e === "object" && e !== null && "code" in e ? String((e as { code: unknown }).code) : "";
  const name = e instanceof Error ? e.name : "Error";
  return `${name}${code ? `:${code}` : ""}`.slice(0, 120);
}

export interface BatchConfig { recipients: string[]; adminBaseUrl: string; limit?: number }

export async function runBatch(store: WorkerStore, sender: EmailSender | null, cfg: BatchConfig): Promise<{ sent: number; failed: number }> {
  if (!sender) throw new NotConfiguredError("fornecedor de email não configurado");
  if (cfg.recipients.length === 0) throw new NotConfiguredError("destinatários não configurados");
  if (!/^https?:\/\//.test(cfg.adminBaseUrl)) throw new NotConfiguredError("ADMIN_BASE_URL não configurado");

  const batch = await store.claim(cfg.limit ?? 10);
  let sent = 0, failed = 0;
  for (const n of batch) {
    try {
      const { subject, text } = composeEmail(n, cfg.adminBaseUrl);
      await sender.send({ to: cfg.recipients, subject, text });
      await store.finish(n.notificationId, true, null);
      sent++;
    } catch (e) {
      failed++;
      await store.finish(n.notificationId, false, safeError(e)); // volta a PENDING com backoff, ou FAILED no limite
    }
  }
  return { sent, failed };
}
