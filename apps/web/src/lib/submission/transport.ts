import { parseSubmissionResponse } from "./contract.ts";
import type { SubmissionPayload, SubmissionResult } from "./contract.ts";

/**
 * Transporte do formulário. Fase 2: NÃO existe backend. Sem endpoint configurado, nada é enviado e o
 * resultado é "unavailable" — a interface nunca apresenta sucesso. Fase 3 define NEXT_PUBLIC_SUBMISSIONS_ENDPOINT.
 */
export const SUBMISSIONS_ENDPOINT: string = process.env.NEXT_PUBLIC_SUBMISSIONS_ENDPOINT ?? "";

export const isSubmissionBackendAvailable = (endpoint: string = SUBMISSIONS_ENDPOINT): boolean =>
  endpoint.trim() !== "";

export type TransportResult = SubmissionResult | { kind: "unavailable" };

type FetchLike = (
  input: string,
  init: { method: string; headers: Record<string, string>; body: string; signal?: AbortSignal },
) => Promise<{ status: number; headers: { get(name: string): string | null }; json(): Promise<unknown> }>;

export async function sendSubmission(
  payload: SubmissionPayload,
  options: { endpoint?: string; fetchImpl?: FetchLike; timeoutMs?: number } = {},
): Promise<TransportResult> {
  const endpoint = options.endpoint ?? SUBMISSIONS_ENDPOINT;
  if (!isSubmissionBackendAvailable(endpoint)) return { kind: "unavailable" };

  const doFetch: FetchLike = options.fetchImpl ?? ((input, init) => fetch(input, init));
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? 15000);
  try {
    const res = await doFetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    let body: unknown = null;
    try {
      body = await res.json();
    } catch {
      body = null;
    }
    return parseSubmissionResponse(res.status, body, res.headers.get("Retry-After"));
  } catch {
    return { kind: "not_persisted" };
  } finally {
    clearTimeout(timer);
  }
}
