import { test, expect } from '@playwright/test';
import { BillPage, MESSAGES } from './bill-page';

test.describe('Regression of existing price and quantity validation (FR-5, NFR-3)', () => {
  let bill: BillPage;
  test.beforeEach(async ({ page }) => {
    bill = new BillPage(page);
    await bill.open();
  });

  const priceCases: Array<[string, string, string]> = [
    ['', MESSAGES.M1, 'blank'],
    ['0', MESSAGES.M3, 'zero'],
    ['0.00', MESSAGES.M3, 'zero with decimals'],
    ['-5', MESSAGES.M3, 'negative'],
    ['abc', MESSAGES.M3, 'non-numeric'],
    ['1.234', MESSAGES.M3, 'three decimals'],
    ['1000000.01', MESSAGES.M5, 'above maximum'],
    ['10000000', MESSAGES.M5, 'eight digits'],
  ];
  for (const [value, message, why] of priceCases) {
    test(`price "${value}" (${why}) shows its message and hides results`, { tag: ['@FR-5', '@REG-PRICE'] }, async () => {
      await bill.calculate(value, '2', '10');
      await expect(bill.priceError).toHaveText(message);
      await expect(bill.price).toHaveAttribute('aria-invalid', 'true');
      await expect(bill.discountError).toBeHidden();
      await bill.expectResultsClearedAndHidden();
    });
  }

  const qtyCases: Array<[string, string, string]> = [
    ['', MESSAGES.M2, 'blank'],
    ['0', MESSAGES.M4, 'zero'],
    ['-1', MESSAGES.M4, 'negative'],
    ['1.5', MESSAGES.M4, 'decimal'],
    ['two', MESSAGES.M4, 'non-numeric'],
    ['10001', MESSAGES.M6, 'above maximum'],
    ['100000', MESSAGES.M6, 'six digits'],
  ];
  for (const [value, message, why] of qtyCases) {
    test(`quantity "${value}" (${why}) shows its message and hides results`, { tag: ['@FR-5', '@REG-QTY'] }, async () => {
      await bill.calculate('50.00', value, '10');
      await expect(bill.quantityError).toHaveText(message);
      await expect(bill.quantity).toHaveAttribute('aria-invalid', 'true');
      await expect(bill.discountError).toBeHidden();
      await bill.expectResultsClearedAndHidden();
    });
  }

  test('boundary price 1000000.00 and quantity 10000 are accepted', { tag: ['@REG-PRICE', '@REG-QTY'] }, async () => {
    await bill.calculate('1000000.00', '10000', '');
    await expect(bill.results).toBeVisible();
    await expect(bill.priceError).toBeHidden();
    await expect(bill.quantityError).toBeHidden();
  });

  test('smallest price 0.01 and quantity 1 are accepted', { tag: ['@REG-PRICE', '@REG-QTY'] }, async () => {
    await bill.calculate('0.01', '1', '');
    await bill.expectBreakdown('0.01', '0.00', '0.01');
  });

  test('valid price and quantity with blank discount: subtotal equals final total', { tag: ['@REG-PRICE', '@REG-QTY', '@AC-2'] }, async () => {
    await bill.calculate('12.34', '5', '');
    await bill.expectBreakdown('61.70', '0.00', '61.70');
  });
});
