/**
 * Matriz de papéis e capacidades (PROPOSTA do dossiê §5; aprovação do proprietário pendente nas linhas
 * marcadas). Verificada SEMPRE no servidor; esconder botões não é controlo de acesso.
 */
export type Role = "ADMIN" | "OPERATOR" | "READER";
export const ROLES: readonly Role[] = ["ADMIN", "OPERATOR", "READER"];

export type Capability =
  | "submissions.read"
  | "submissions.change_status"
  | "audit.read"
  | "users.manage" // gestão de utilizadores pelo painel: âmbito por aprovar (decisão 14)
  | "data.erase"; // eliminação/anonimização: depende de P13

const MATRIX: Record<Role, readonly Capability[]> = {
  ADMIN: ["submissions.read", "submissions.change_status", "audit.read", "users.manage", "data.erase"],
  OPERATOR: ["submissions.read", "submissions.change_status"],
  READER: ["submissions.read"],
};

export function isRole(x: unknown): x is Role {
  return x === "ADMIN" || x === "OPERATOR" || x === "READER";
}

export function can(role: unknown, capability: Capability): boolean {
  return isRole(role) && MATRIX[role].includes(capability);
}
