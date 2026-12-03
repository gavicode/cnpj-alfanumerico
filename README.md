<p align="center"><img src="banner.svg" alt="cnpj-alfanumerico" width="100%"></p>

# cnpj-alfanumerico

> Validate, generate, mask, batch-check and **scan legacy code** for Brazil's new **alphanumeric CNPJ** (effective 2026). Zero dependencies, TypeScript, works in Node and the browser.
> PT-BR: Validar, gerar, mascarar, checar em lote e **varrer código legado** para o novo **CNPJ alfanumérico** (vigente em 2026). Sem dependências, TypeScript, Node e navegador.

Most libraries only validate the check digit offline. This one also **generates** valid test data, **masks** input, runs in **batch**, and **scans a codebase** for old numeric-only CNPJ validation that breaks with letters — the gap in the ecosystem today.

PT-BR: A maioria das libs só valida o dígito verificador. Esta também **gera** dados de teste válidos, aplica **máscara**, roda em **lote** e **varre o código** procurando validação antiga (só-numérica) que quebra com letras — a lacuna do ecossistema hoje.

## The format / O formato

14 positions: 12 base chars in `[0-9A-Z]` + 2 numeric check digits (module 11 over each char's `ASCII-48` value). Backward-compatible with the classic numeric CNPJ.

Official example: `12.ABC.345/01DE-35`.

## Install / Instalar

```sh
npm install cnpj-alfanumerico
npm run build   # gera dist/
```

## API

```ts
import { isValid, format, maskInput, generate, checkDigits, strip } from "cnpj-alfanumerico";

isValid("12.ABC.345/01DE-35");   // true
isValid("11222333000181");       // true (numérico clássico)
checkDigits("12ABC34501DE");     // "35"
format("12ABC34501DE35");        // "12.ABC.345/01DE-35"
maskInput("12ABC3");             // "12.ABC.3"  (para campo de input)
generate();                      // ex.: "7KQ2M9XJ4P1A58" (sempre válido — fixtures de teste)
generate({ masked: true });      // com máscara
strip("12.ABC.345/01DE-35");     // "12ABC34501DE35"
```

## CLI

```sh
cnpj validate 12.ABC.345/01DE-35      # VÁLIDO / INVÁLIDO
cnpj gen --count 5 --masked           # gera 5 CNPJs válidos com máscara
cnpj batch clientes.csv               # valida 1 por linha e dá o relatório
cnpj scan ./meu-projeto               # acha validação de CNPJ só-numérica (legado) no código
```

## Why "scan" matters / Por que o "scan" importa

Systems that validated CNPJ with `\d{14}`, `parseInt`, `isdigit()` or "only digits" normalization **reject valid alphanumeric CNPJs**. `cnpj scan` lists those spots so you can fix them before 2026.

PT-BR: Sistemas que validavam CNPJ com `\d{14}`, `parseInt`, `isdigit()` ou normalização "só dígitos" vão **recusar CNPJs alfanuméricos válidos**. O `cnpj scan` lista esses pontos para você corrigir antes de 2026.

## Test / Testar

```sh
npm test
```

## References / Referências

IN RFB nº 2.229/2024 · NT COCAD/SUARA/RFB nº 49/2024 · Serpro.

## License

MIT © gavicoding
