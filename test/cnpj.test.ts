import { test } from "node:test";
import assert from "node:assert/strict";
import { isValid, checkDigits, format, maskInput, generate, strip } from "../src/cnpj.js";

test("DV do exemplo oficial alfanumérico", () => {
  assert.equal(checkDigits("12ABC34501DE"), "35");
  assert.ok(isValid("12ABC34501DE35"));
  assert.ok(isValid("12.ABC.345/01DE-35"));
});

test("compatível com CNPJ numérico clássico", () => {
  assert.equal(checkDigits("112223330001"), "81");
  assert.ok(isValid("11222333000181"));
  assert.ok(isValid("11.222.333/0001-81"));
});

test("rejeita inválidos", () => {
  assert.ok(!isValid("12ABC34501DE34"));          // DV errado
  assert.ok(!isValid("00000000000000"));          // repetição
  assert.ok(!isValid("12ABC34501DE"));            // curto
  assert.ok(!isValid("12ABC34501DEA5"));          // DV com letra
  assert.ok(!isValid("1$ABC34501DE35"));          // caractere inválido
});

test("format e máscara progressiva", () => {
  assert.equal(format("12ABC34501DE35"), "12.ABC.345/01DE-35");
  assert.equal(maskInput("12ABC3"), "12.ABC.3");
  assert.equal(strip("12.ABC.345/01DE-35"), "12ABC34501DE35");
});

test("generate produz sempre válidos", () => {
  for (let i = 0; i < 500; i++) assert.ok(isValid(generate()));
  for (let i = 0; i < 100; i++) assert.ok(isValid(generate({ numericOnly: true })));
  assert.ok(isValid(generate({ masked: true }).replace(/[^0-9A-Z]/gi, "")));
});
