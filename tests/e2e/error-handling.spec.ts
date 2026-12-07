import { test, expect } from '@playwright/test';
import { BillPage, MESSAGES } from './bill-page';

test.describe('Error handling, clearing results and accessibility (FR-5, AC-3, NFR-2)', () => {
  let bill: BillPage;
  test.beforeEach(async ({ page }) => {
    bill = new BillPage(page);
    await bill.open();
  });

  test('initial state: no results, no errors, no aria-invalid', { tag: ['@FR-5', '@NFR-2'] }, async () => {
    await expect(bill.results).toBeHidden();
    for (const e of [bill.priceError, bill.quantityError, bill.discountError]) await expect(e).toBeHidden();
    for (const i of [bill.price, bill.quantity, bill.discount]) await expect(i).not.toHaveAttribute('aria-invalid', /.*/);
  });

  test('invalid discount clears a previously displayed result', { tag: ['@AC-3', '@FR-5'] }, async () => {
    await bill.calculate('50.00', '2', '10');
    await bill.expectBreakdown('100.00', '10.00', '90.00');
    await bill.discount.fill('100.01');
    await bill.button.click();
    await expect(bill.discountError).toHaveText(MESSAGES.M7);
    await bill.expectResultsClearedAndHidden();
    await expect(bill.priceError).toBeHidden();
    await expect(bill.quantityError).toBeHidden();
  });

  test('stale values are not present anywhere after an error', { tag: ['@AC-3', '@FR-5'] }, async () => {
    await bill.calculate('50.00', '2', '10');
    await bill.discount.fill('abc');
    await bill.button.click();
    await expect(bill.page.locator('#results').getByText('90.00')).toHaveCount(0);
  });

  test('invalid price clears a previously displayed result', { tag: ['@FR-5'] }, async () => {
    await bill.calculate('50.00', '2', '10');
    await bill.price.fill('abc');
    await bill.button.click();
    await expect(bill.priceError).toHaveText(MESSAGES.M3);
    await bill.expectResultsClearedAndHidden();
  });

  test('invalid quantity clears a previously displayed result', { tag: ['@FR-5'] }, async () => {
    await bill.calculate('50.00', '2', '10');
    await bill.quantity.fill('0');
    await bill.button.click();
    await expect(bill.quantityError).toHaveText(MESSAGES.M4);
    await bill.expectResultsClearedAndHidden();
  });

  test('correcting the discount removes the error and shows the result', { tag: ['@FR-5', '@AC-1', '@NFR-2'] }, async () => {
    await bill.calculate('50.00', '2', 'ten');
    await expect(bill.discountError).toBeVisible();
    await bill.discount.fill('10');
    await bill.button.click();
    await bill.expectBreakdown('100.00', '10.00', '90.00');
    await expect(bill.discount).not.toHaveAttribute('aria-invalid', /.*/);
    await expect(bill.discountError).toHaveText('');
  });

  test('mixed invalid: price and discount both show their messages', { tag: ['@FR-5', '@AC-3'] }, async () => {
    await bill.calculate('abc', '2', '101');
    await expect(bill.priceError).toHaveText(MESSAGES.M3);
    await expect(bill.discountError).toHaveText(MESSAGES.M7);
    await expect(bill.quantityError).toBeHidden();
    await bill.expectResultsClearedAndHidden();
  });

  test('mixed invalid: quantity and discount both show their messages', { tag: ['@FR-5'] }, async () => {
    await bill.calculate('10', '0', '-5');
    await expect(bill.quantityError).toHaveText(MESSAGES.M4);
    await expect(bill.discountError).toHaveText(MESSAGES.M7);
    await expect(bill.priceError).toBeHidden();
    await bill.expectResultsClearedAndHidden();
  });

  test('all three inputs invalid: three messages, aria-invalid on all, no results', { tag: ['@FR-5', '@NFR-2'] }, async () => {
    await bill.calculate('', '', 'x');
    await expect(bill.priceError).toHaveText(MESSAGES.M1);
    await expect(bill.quantityError).toHaveText(MESSAGES.M2);
    await expect(bill.discountError).toHaveText(MESSAGES.M7);
    for (const i of [bill.price, bill.quantity, bill.discount]) await expect(i).toHaveAttribute('aria-invalid', 'true');
    await bill.expectResultsClearedAndHidden();
  });

  test('invalid price and quantity with a valid discount do not flag the discount', { tag: ['@FR-5'] }, async () => {
    await bill.calculate('', '', '10');
    await expect(bill.priceError).toHaveText(MESSAGES.M1);
    await expect(bill.quantityError).toHaveText(MESSAGES.M2);
    await expect(bill.discountError).toBeHidden();
    await expect(bill.discount).not.toHaveAttribute('aria-invalid', /.*/);
  });

  test('error elements use role=alert and inputs are described by them', { tag: ['@NFR-2'] }, async () => {
    const pairs = [
      [bill.price, bill.priceError],
      [bill.quantity, bill.quantityError],
      [bill.discount, bill.discountError],
    ] as const;
    for (const [input, error] of pairs) {
      await expect(error).toHaveAttribute('role', 'alert');
      const errorId = await error.getAttribute('id');
      await expect(input).toHaveAttribute('aria-describedby', errorId!);
    }
  });

  test('discount error is exposed to assistive technology as an alert', { tag: ['@NFR-2', '@FR-5'] }, async () => {
    await bill.calculate('10', '1', '200');
    await expect(bill.page.getByRole('alert').filter({ hasText: MESSAGES.M7 })).toBeVisible();
    await expect(bill.page.getByLabel('Discount (%)')).toHaveAttribute('aria-invalid', 'true');
  });

  test('results region is a status live region', { tag: ['@NFR-2', '@FR-4'] }, async () => {
    await expect(bill.results).toHaveAttribute('role', 'status');
  });

  test('entered invalid values are kept for correction', { tag: ['@FR-5'] }, async () => {
    await bill.calculate('10', '1', 'ten');
    await expect(bill.discount).toHaveValue('ten');
  });
});
