/**
 * Hash de palavras-passe com scrypt (node:crypto, sem dependências).
 * Argon2id foi avaliado: `crypto.argon2` só existe em versões recentes do Node e não pôde ser verificado
 * no ambiente de desenvolvimento desta fase (Node 22). O formato é auto-descritivo (`scrypt$...`), por isso
 * um algoritmo novo pode coexistir e `needsRehash` migra os hashes no login seguinte.
 */
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

export interface ScryptParams {
  N: number;
  r: number;
  p: number;
  keyLen: number;
}

/** OWASP indica N=2^16, r=8, p=2 como opção equivalente (≈ 64 MiB × p). Ajustar ao alojamento (D-02). */
export const DEFAULT_PARAMS: ScryptParams = { N: 65536, r: 8, p: 2, keyLen: 32 };
export const PASSWORD_MIN = 12;
export const PASSWORD_MAX = 128; // limita custo de CPU por pedido

const maxmem = (p: ScryptParams) => 256 * p.N * p.r + 1024 * 1024;

function derive(password: string, salt: Buffer, p: ScryptParams): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password.normalize("NFKC"), salt, p.keyLen, { N: p.N, r: p.r, p: p.p, maxmem: maxmem(p) }, (err, key) =>
      err ? reject(err) : resolve(key),
    );
  });
}

export function checkPasswordPolicy(password: string): string | null {
  if (password.length < PASSWORD_MIN) return `A palavra-passe deve ter pelo menos ${PASSWORD_MIN} caracteres.`;
  if (password.length > PASSWORD_MAX) return `A palavra-passe não pode ter mais de ${PASSWORD_MAX} caracteres.`;
  return null;
}

export async function hashPassword(password: string, params: ScryptParams = DEFAULT_PARAMS): Promise<string> {
  const policy = checkPasswordPolicy(password);
  if (policy) throw new Error(policy);
  const salt = randomBytes(16);
  const key = await derive(password, salt, params);
  return ["scrypt", params.N, params.r, params.p, salt.toString("base64url"), key.toString("base64url")].join("$");
}

function parse(stored: string): { params: ScryptParams; salt: Buffer; key: Buffer } | null {
  const parts = stored.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return null;
  const [N, r, p] = [Number(parts[1]), Number(parts[2]), Number(parts[3])];
  if (![N, r, p].every((n) => Number.isInteger(n) && n > 0) || N > 2 ** 20 || r > 32 || p > 16) return null;
  const salt = Buffer.from(parts[4]!, "base64url");
  const key = Buffer.from(parts[5]!, "base64url");
  if (salt.length < 8 || key.length < 16) return null;
  return { params: { N, r, p, keyLen: key.length }, salt, key };
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  if (password.length > PASSWORD_MAX) return false;
  const parsed = parse(stored);
  if (!parsed) return false;
  const key = await derive(password, parsed.salt, parsed.params);
  return key.length === parsed.key.length && timingSafeEqual(key, parsed.key);
}

export function needsRehash(stored: string, target: ScryptParams = DEFAULT_PARAMS): boolean {
  const parsed = parse(stored);
  if (!parsed) return true;
  const { params } = parsed;
  return params.N < target.N || params.r < target.r || params.p < target.p || params.keyLen < target.keyLen;
}

let dummy: Promise<string> | undefined;
/** Para utilizadores inexistentes: gasta o mesmo tempo e devolve sempre false (evita enumeração por tempo). */
export async function verifyAgainstDummy(password: string, params: ScryptParams = DEFAULT_PARAMS): Promise<false> {
  dummy ??= hashPassword("palavra-passe-fictícia-12345", params);
  await verifyPassword(password, await dummy);
  return false;
}
