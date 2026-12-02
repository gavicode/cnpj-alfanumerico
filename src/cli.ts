#!/usr/bin/env node
/**
 * CLI do cnpj-alfanumerico.
 *   cnpj validate <valor>                 valida um CNPJ (com ou sem máscara)
 *   cnpj gen [--count N] [--numeric] [--masked]   gera CNPJ(s) válido(s) para teste
 *   cnpj batch <arquivo>                  valida um CNPJ por linha (CSV/TXT), imprime relatório
 *   cnpj scan <pasta>                     procura validação de CNPJ LEGADA (só-numérica) no código
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";
import { isValid, format, generate, strip } from "./cnpj.js";

const [, , cmd, ...args] = process.argv;

function flag(name: string): boolean {
  return args.includes(`--${name}`);
}
function opt(name: string, def: string): string {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
}

function cmdValidate(v: string): number {
  if (!v) return usage();
  const ok = isValid(v);
  console.log(`${format(v)}  ${ok ? "VÁLIDO" : "INVÁLIDO"}`);
  return ok ? 0 : 1;
}

function cmdGen(): number {
  const n = Math.max(1, parseInt(opt("count", "1"), 10) || 1);
  for (let i = 0; i < n; i++) {
    console.log(generate({ numericOnly: flag("numeric"), masked: flag("masked") }));
  }
  return 0;
}

function cmdBatch(file: string): number {
  if (!file) return usage();
  const linhas = readFileSync(file, "utf8").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  let ok = 0, bad = 0;
  for (const l of linhas) {
    const valor = l.split(/[;,\t]/)[0];
    const v = isValid(valor);
    v ? ok++ : bad++;
    console.log(`${v ? "OK " : "ERR"}  ${format(valor)}`);
  }
  console.log(`\nTotal: ${linhas.length} | válidos: ${ok} | inválidos: ${bad}`);
  return bad ? 1 : 0;
}

// Scanner de legado: acha padrões que validam CNPJ assumindo SÓ dígitos (quebram com alfanumérico).
const LEGACY_PATTERNS: Array<[RegExp, string]> = [
  [/\\d\{14\}/, "regex \\d{14} (só dígitos — não aceita letras)"],
  [/\[0-9\]\{14\}/, "regex [0-9]{14} (só dígitos)"],
  [/\bint\s*\(\s*cnpj/i, "conversão de CNPJ para inteiro (perde letras)"],
  [/parseInt\s*\(\s*cnpj/i, "parseInt(cnpj) (perde letras)"],
  [/cnpj\.replace\([^)]*\\D/i, "replace(\\D) assumindo numérico"],
  [/isdigit\(\)/i, "isdigit() em CNPJ (rejeita letras)"],
  [/\bonly_?digits|somente_?digitos|apenas_?numeros/i, "normalização só-dígitos"],
];
const SCAN_EXT = new Set([".js", ".ts", ".py", ".php", ".java", ".cs", ".go", ".rb", ".sql", ".kt"]);

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (/^(node_modules|\.git|dist|\.venv|\.next|vendor)$/.test(name)) continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (SCAN_EXT.has(extname(p))) out.push(p);
  }
  return out;
}

function cmdScan(dir: string): number {
  if (!dir) return usage();
  let hits = 0;
  for (const file of walk(dir)) {
    const linhas = readFileSync(file, "utf8").split(/\r?\n/);
    linhas.forEach((linha, i) => {
      if (!/cnpj/i.test(linha)) return;
      for (const [re, motivo] of LEGACY_PATTERNS) {
        if (re.test(linha)) {
          hits++;
          console.log(`${file}:${i + 1}  ${motivo}\n    ${linha.trim().slice(0, 120)}`);
          break;
        }
      }
    });
  }
  console.log(`\n${hits} ponto(s) de validação de CNPJ possivelmente incompatível(is) com alfanumérico.`);
  return hits ? 1 : 0;
}

function usage(): number {
  console.log(`cnpj-alfanumerico
  cnpj validate <valor>
  cnpj gen [--count N] [--numeric] [--masked]
  cnpj batch <arquivo>
  cnpj scan <pasta>`);
  return 2;
}

const code =
  cmd === "validate" ? cmdValidate(strip(args[0] ?? ""))
  : cmd === "gen" || cmd === "generate" ? cmdGen()
  : cmd === "batch" ? cmdBatch(args[0])
  : cmd === "scan" ? cmdScan(args[0])
  : usage();
process.exit(code);
