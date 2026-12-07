import { test, expect } from '@playwright/test';
import { BillPage, MESSAGES } from './bill-page';

// Valid price 10.00 x quantity 1 is used so that the discount is the only variable under test.
test.describe('Discount input and validation (FR-1, FR-2, AC-1, AC-2)', () => {
  let bill: BillPage;
  test.beforeEach(async ({ page }) => {
    bill = new BillPage(page);
    await bill.open();
  });

  test('discount field is present, labelled and optional', { tag: ['@FR-1'] }, async () => {
    await expect(bill.page.getByLabel('Discount (%)')).toBeVisible();
    await expect(bill.discount).toHaveValue('');
    await expect(bill.discountError).toBeHidden();
    await expect(bill.page.locator('#total-output')).toHaveCount(0);
  });

  test('blank discount is accepted and treated as 0%', { tag: ['@FR-1', '@FR-2', '@AC-2'] }, async () => {
    await bill.calculate('10.00', '3', '');
    await bill.expectBreakdown('30.00', '0.00', '30.00');
  });

  test('whitespace-only discount is treated as blank', { tag: ['@FR-2', '@AC-2'] }, async () => {
    await bill.calculate('10.00', '3', '   ');
    await bill.expectBreakdown('30.00', '0.00', '30.00');
  });

  for (const value of ['0', '0.0', '0.00', '10', '10.5', '10.50', '100', '100.0', '100.00', '99.99', '0.01']) {
    test(`accepts valid discount "${value}"`, { tag: ['@FR-2', '@AC-1'] }, async () => {
      await bill.calculate('10.00', '1', value);
      await expect(bill.results).toBeVisible();
      await expect(bill.discountError).toBeHidden();
      await expect(bill.discount).not.toHaveAttribute('aria-invalid', /.*/);
    });
  }

  const invalid: Array<[string, string]> = [
    ['-1', 'negative'],
    ['-0.01', 'small negative'],
    ['100.01', 'just above 100'],
    ['101', 'above 100'],
    ['1000', 'four whole digits'],
    ['10.123', 'three decimals'],
    ['0.001', 'three decimals near zero'],
    ['100.001', 'three decimals above 100'],
    ['ten', 'non-numeric text'],
    ['10%', 'percent sign'],
    ['1e1', 'exponent notation'],
    ['1,5', 'comma decimal separator'],
    ['abc10', 'letters then digits'],
    ['--5', 'double sign'],
  ];
  for (const [value, why] of invalid) {
    test(`rejects invalid discount "${value}" (${why}) with M-7`, { tag: ['@FR-2', '@FR-5', '@AC-3'] }, async () => {
      await bill.calculate('10.00', '1', value);
      await expect(bill.discountError).toBeVisible();
      await expect(bill.discountError).toHaveText(MESSAGES.M7);
      await expect(bill.discount).toHaveAttribute('aria-invalid', 'true');
      await bill.expectResultsClearedAndHidden();
    });
  }

  test('discount value is not altered by calculation', { tag: ['@FR-1'] }, async () => {
    await bill.calculate('10.00', '1', '10.50');
    await expect(bill.discount).toHaveValue('10.50');
    await expect(bill.price).toHaveValue('10.00');
    await expect(bill.quantity).toHaveValue('1');
  });
});
