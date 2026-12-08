/**
 * Origem do pedido para efeitos de limite de utilização.
 * ATENÇÃO (decisão D-02, alojamento): só se pode confiar num cabeçalho de IP se o alojamento o definir
 * e o cliente não o puder forjar. Configurável por TRUSTED_IP_HEADER; sem cabeçalho ⇒ "unknown"
 * (todos partilham um balde, o que limita mais, nunca menos).
 */
export function clientIpFrom(header: (name: string) => string | null, trustedHeader: string | undefined): string {
  const name = (trustedHeader ?? "x-forwarded-for").toLowerCase();
  const raw = header(name);
  if (!raw) return "unknown";
  const first = (name === "x-forwarded-for" ? raw.split(",")[0] : raw)?.trim() ?? "";
  return first.length > 0 && first.length <= 64 ? first : "unknown";
}
