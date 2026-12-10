# Test Execution Report: Bill discount percentage (EPMCDMETST-76737)

Branch: `feature/bill-discount-percentage`

## Execution status: NOT YET EXECUTED

`npm install` and `npx playwright install chromium` were blocked by the permission classifier in the
session that authored these tests, so the Playwright suite has NOT been run. Pass/fail counts are therefore
not available. To run:

    cd tests
    npm install
    npx playwright install chromium
    npx playwright test

What was verified instead: every expected value in the specs (subtotal, discount amount, final total,
rounding cases, thousands separators) and every valid/invalid discount input was checked by running the
application own modules (`src/bill-calculator.js`, `src/money-formatter.js`, `src/input-validator.js`)
directly in Node. All 16 calculation rows and 22 discount inputs matched the expectations in the specs.
Selector, role and aria expectations were derived from reading `index.html` and the renderer; they are
unconfirmed in a browser. Any failure on first run should be triaged as a test defect first.

## Deliverables

| Item | Count |
|---|---|
| Feature files (`tests/features/*.feature`) | 4 |
| Gherkin scenarios / outlines | 35 (about 88 cases once Examples are expanded) |
| Playwright tests (`tests/e2e/*.spec.ts`) | 88 (data driven, one test per example) |

Gherkin tags map to requirement IDs (`@FR-n`, `@AC-n`, `@NFR-n`, `@OD-1`). Playwright tests carry the same
tags via the `tag` option, so `npx playwright test --grep @AC-3` selects them.

## Requirement coverage

| ID | Covered by |
|---|---|
| FR-1 optional discount field | discount-validation: field present, blank accepted, values unchanged |
| FR-2 validation 0 to 100, 2 decimals | valid set (0, 0.0, 0.00, 10, 10.5, 10.50, 99.99, 100, 100.00) and invalid set (-1, 100.01, 101, 10.123, ten, 10%, 1e1, 1,5, etc.) with M-7 |
| FR-3 calculation | discount-calculation: breakdown table, rounding half-up table, no-drift cases |
| FR-4 output, two decimals | labels, 2-decimal formatting, thousands separators, repeat calculation |
| FR-5 errors clear results | error-handling: discount, price, quantity errors after a valid result; mixed errors; all three invalid |
| FR-6 example | 50.00 x 2 at 10% gives 90.00 |
| AC-1 to AC-5 | AC-1 valid set and breakdown, AC-2 blank discount, AC-3 invalid discount after valid result, AC-4 formatting, AC-5 example |
| NFR-1 CSP | CSP meta present, no external requests, no console errors, no HTML injection |
| NFR-2 accessibility | role=alert, aria-describedby, aria-invalid set and removed, status region, keyboard trigger |
| NFR-3 no float drift | max values (10,000,000,000.00), 0.10 x 3 at 10%, 1.15 at 10%, rounding table |
| OD-1 rounding | asserted as half-up (developer default); flip these expectations if the decision changes |
| Regression | price M-1/M-3/M-5, quantity M-2/M-4/M-6, boundaries 0.01 / 1,000,000.00 / 10,000 |

## Defects and observations

No application defects were identified by static review. Observations and document gaps:

1. OD-1 (rounding rule) is still an open decision in the FRD. Tests assert half-up, as implemented.
2. The FRD does not specify behaviour for `.5`, `10.` or surrounding whitespace such as ` 10 `. The implementation
   rejects `.5` and `10.` (M-7) and trims whitespace. These cases are intentionally not asserted.
3. The FRD says a non-blank discount of exactly `0` is valid and shows `0.00`; confirmed by the model-level check.
4. The CSP forbids inline script, so the app must be served over HTTP (ES modules do not load from `file://`);
   the Playwright config serves the repo root with `http-server`.
