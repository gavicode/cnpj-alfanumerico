/**
 * CNPJ alfanumérico (vigente a partir de 2026) — validação, geração, máscara e formatação.
 *
 * Formato: 14 posições. As 12 primeiras são a base em [0-9A-Z]; as 2 últimas são dígitos
 * verificadores (DV) numéricos, calculados por módulo 11 sobre o valor (ASCII - 48) de cada
 * caractere da base. Compatível com o CNPJ numérico antigo (letras são um superconjunto).
 *
 * Referências: IN RFB nº 2.229/2024; NT COCAD/SUARA/RFB nº 49/2024; Serpro.
 * Zero dependências. Funciona em Node e no navegador.
 */

const BASE_LEN = 12;
const FULL_LEN = 14;
const RE_BASE = /^[0-9A-Z]{12}$/;
const RE_FULL = /^[0-9A-Z]{12}[0-9]{2}$/;

/** Remove tudo que não for letra/dígito e coloca em maiúsculas. */
export function strip(cnpj: string): string {
  return (cnpj ?? "").toUpperCase().replace(/[^0-9A-Z]/g, "");
}

/** Valor de um caractere para o cálculo do DV: '0'-'9' → 0-9, 'A'-'Z' → 17-42 (ASCII - 48). */
function charValue(ch: string): number {
  return ch.charCodeAt(0) - 48;
}

/** Pesos do módulo 11 da direita para a esquerda: 2,3,4,5,6,7,8,9 ciclando. */
function weightAt(indexFromLeft: number, length: number): number {
  return ((length - 1 - indexFromLeft) % 8) + 2;
}

/** Calcula um dígito verificador por módulo 11 sobre os valores informados. */
function checkDigit(values: number[]): number {
  let sum = 0;
  for (let i = 0; i < values.length; i++) sum += values[i] * weightAt(i, values.length);
  const r = sum % 11;
  return r < 2 ? 0 : 11 - r;
}

/**
 * Calcula os 2 dígitos verificadores a partir da base de 12 caracteres (com ou sem máscara).
 * Lança Error se a base não tiver exatamente 12 caracteres [0-9A-Z].
 */
export function checkDigits(base: string): string {
  const b = strip(base).slice(0, BASE_LEN);
  if (!RE_BASE.test(b)) throw new Error(`Base inválida para CNPJ alfanumérico: "${base}"`);
  const vals = b.split("").map(charValue);
  const dv1 = checkDigit(vals);
  const dv2 = checkDigit([...vals, dv1]);
  return `${dv1}${dv2}`;
}

/** true se o CNPJ (com ou sem máscara) for válido: formato correto e DVs conferem. */
export function isValid(cnpj: string): boolean {
  const c = strip(cnpj);
  if (c.length !== FULL_LEN || !RE_FULL.test(c)) return false;
  if (/^(.)\1{13}$/.test(c)) return false; // rejeita repetição total (00000000000000 etc.)
  try {
    return checkDigits(c.slice(0, BASE_LEN)) === c.slice(BASE_LEN);
  } catch {
    return false;
  }
}

/** Aplica a máscara AA.AAA.AAA/AAAA-DD. Retorna o valor cru se não tiver 14 posições. */
export function format(cnpj: string): string {
  const c = strip(cnpj);
  if (c.length !== FULL_LEN) return c;
  return `${c.slice(0, 2)}.${c.slice(2, 5)}.${c.slice(5, 8)}/${c.slice(8, 12)}-${c.slice(12)}`;
}

/** Máscara progressiva para campo de input (vai formatando conforme o usuário digita). */
export function maskInput(partial: string): string {
  const c = strip(partial).slice(0, FULL_LEN);
  let out = c.slice(0, 2);
  if (c.length > 2) out += "." + c.slice(2, 5);
  if (c.length > 5) out += "." + c.slice(5, 8);
  if (c.length > 8) out += "/" + c.slice(8, 12);
  if (c.length > 12) out += "-" + c.slice(12, 14);
  return out;
}

export interface GenerateOptions {
  /** Só dígitos (CNPJ numérico clássico válido) em vez de alfanumérico. */
  numericOnly?: boolean;
  /** Já devolve com máscara. */
  masked?: boolean;
  /** Base fixa (preenche o resto aleatoriamente até 12) — útil para testes determinísticos. */
  base?: string;
}

const ALPHANUM = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const NUM = "0123456789";

/** Gera um CNPJ alfanumérico VÁLIDO (para dados de teste/fixtures). */
export function generate(opts: GenerateOptions = {}): string {
  const alphabet = opts.numericOnly ? NUM : ALPHANUM;
  let base = strip(opts.base ?? "").slice(0, BASE_LEN);
  while (base.length < BASE_LEN) base += alphabet[Math.floor(Math.random() * alphabet.length)];
  const full = base + checkDigits(base);
  return opts.masked ? format(full) : full;
}

/** Diz se uma string "parece" um CNPJ (14 posições no formato), sem validar o DV. */
export function looksLikeCnpj(s: string): boolean {
  return RE_FULL.test(strip(s));
}

export default { strip, checkDigits, isValid, format, maskInput, generate, looksLikeCnpj };
