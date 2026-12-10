import { test, expect } from '@playwright/test';
import { BillPage } from './bill-page';

test.describe('Bill breakdown calculation and output (FR-3, FR-4, FR-6, AC-1, AC-4, AC-5, NFR-3)', () => {
  let bill: BillPage;
  test.beforeEach(async ({ page }) => {
    bill = new BillPage(page);
    await bill.open();
  });

  test('50.00 x 2 at 10% gives final total 90.00', { tag: ['@FR-6', '@AC-5', '@AC-1', '@FR-3'] }, async () => {
    await bill.calculate('50.00', '2', '10');
    await bill.expectBreakdown('100.00', '10.00', '90.00');
  });

  test('results area shows labelled Subtotal, Discount amount and Final total', { tag: ['@FR-4'] }, async () => {
    await bill.calculate('50.00', '2', '10');
    await expect(bill.results).toContainText('Subtotal:');
    await expect(bill.results).toContainText('Discount amount:');
    await expect(bill.results).toContainText('Final total:');
  });

  const cases: Array<{ name: string; price: string; qty: string; disc: string; sub: string; amt: string; fin: string; tags: string[] }> = [
    { name: 'blank discount applies no discount', price: '50.00', qty: '2', disc: '', sub: '100.00', amt: '0.00', fin: '100.00', tags: ['@AC-2', '@FR-3'] },
    { name: '0% discount applies no discount', price: '19.99', qty: '3', disc: '0', sub: '59.97', amt: '0.00', fin: '59.97', tags: ['@FR-3', '@AC-1'] },
    { name: '100% discount gives final total 0.00', price: '100', qty: '1', disc: '100', sub: '100.00', amt: '100.00', fin: '0.00', tags: ['@FR-3', '@AC-1'] },
    { name: 'whole-number price is shown with two decimals', price: '7', qty: '1', disc: '', sub: '7.00', amt: '0.00', fin: '7.00', tags: ['@FR-4', '@AC-4'] },
    { name: 'one-decimal price is shown with two decimals', price: '7.5', qty: '2', disc: '50', sub: '15.00', amt: '7.50', fin: '7.50', tags: ['@FR-4', '@AC-4'] },
    { name: 'one-decimal discount 12.5% on 59.97', price: '19.99', qty: '3', disc: '12.5', sub: '59.97', amt: '7.50', fin: '52.47', tags: ['@FR-3', '@AC-1'] },
    { name: 'thousands separators in large amounts', price: '1234.56', qty: '10', disc: '15.25', sub: '12,345.60', amt: '1,882.70', fin: '10,462.90', tags: ['@FR-4', '@AC-4'] },
    { name: 'maximum price and quantity without drift', price: '1000000.00', qty: '10000', disc: '0', sub: '10,000,000,000.00', amt: '0.00', fin: '10,000,000,000.00', tags: ['@NFR-3', '@FR-4'] },
    { name: 'maximum price and quantity at 100%', price: '1000000.00', qty: '10000', disc: '100', sub: '10,000,000,000.00', amt: '10,000,000,000.00', fin: '0.00', tags: ['@NFR-3'] },
    { name: 'no floating-point drift (0.10 x 3 at 10%)', price: '0.10', qty: '3', disc: '10', sub: '0.30', amt: '0.03', fin: '0.27', tags: ['@NFR-3'] },
    { name: 'no floating-point drift (1.15 x 1 at 10%)', price: '1.15', qty: '1', disc: '10', sub: '1.15', amt: '0.12', fin: '1.03', tags: ['@NFR-3', '@OD-1'] },
  ];
  for (const c of cases) {
    test(`${c.name}: ${c.price} x ${c.qty} @ "${c.disc}"%`, { tag: c.tags }, async () => {
      await bill.calculate(c.price, c.qty, c.disc);
      await bill.expectBreakdown(c.sub, c.amt, c.fin);
    });
  }

  // OD-1 default implemented by the developer: discount amount rounded to nearest cent, half-up.
  // Final total = subtotal - rounded discount amount.
  const rounding: Array<{ name: string; price: string; sub: string; disc: string; amt: string; fin: string }> = [
    { name: 'exact tie 0.5 cent rounds up', price: '0.01', sub: '0.01', disc: '50', amt: '0.01', fin: '0.00' },
    { name: 'tie 0.5 cent rounds up (0.05 at 10%)', price: '0.05', sub: '0.05', disc: '10', amt: '0.01', fin: '0.04' },
    { name: '0.4 cent rounds down', price: '0.04', sub: '0.04', disc: '10', amt: '0.00', fin: '0.04' },
    { name: '0.4999 cent rounds down', price: '0.01', sub: '0.01', disc: '49.99', amt: '0.00', fin: '0.01' },
    { name: '0.0001 cent rounds down', price: '0.01', sub: '0.01', disc: '0.01', amt: '0.00', fin: '0.01' },
    { name: '0.9 cent rounds up', price: '0.09', sub: '0.09', disc: '10', amt: '0.01', fin: '0.08' },
    { name: '33.33% of 0.99 (32.9967 cents) rounds to 0.33', price: '0.99', sub: '0.99', disc: '33.33', amt: '0.33', fin: '0.66' },
    { name: '66.67% of 0.99 (66.0033 cents) rounds to 0.66', price: '0.99', sub: '0.99', disc: '66.67', amt: '0.66', fin: '0.33' },
  ];
  for (const r of rounding) {
    test(`rounding half-up: ${r.name}`, { tag: ['@FR-3', '@OD-1', '@NFR-3'] }, async () => {
      await bill.calculate(r.price, '1', r.disc);
      await bill.expectBreakdown(r.sub, r.amt, r.fin);
    });
  }

  test('rounded discount amount plus final total equals subtotal (0.07 x 3 at 33.33%)', { tag: ['@FR-3', '@NFR-3'] }, async () => {
    // subtotal 21 cents, discount 6.9993 cents -> 7 cents, final 14 cents
    await bill.calculate('0.07', '3', '33.33');
    await bill.expectBreakdown('0.21', '0.07', '0.14');
  });

  test('a second calculation replaces the previous breakdown', { tag: ['@FR-4'] }, async () => {
    await bill.calculate('50.00', '2', '10');
    await bill.expectBreakdown('100.00', '10.00', '90.00');
    await bill.calculate('20.00', '1', '25');
    await bill.expectBreakdown('20.00', '5.00', '15.00');
  });

  test('clicking Calculate repeatedly is idempotent (listener bound once)', { tag: ['@FR-4'] }, async () => {
    await bill.price.fill('50.00');
    await bill.quantity.fill('2');
    await bill.discount.fill('10');
    await bill.button.click();
    await bill.button.click();
    await bill.expectBreakdown('100.00', '10.00', '90.00');
  });

  test('calculation can be triggered from the keyboard', { tag: ['@FR-4', '@NFR-2'] }, async () => {
    await bill.price.fill('50.00');
    await bill.quantity.fill('2');
    await bill.discount.fill('10');
    await bill.button.focus();
    await bill.page.keyboard.press('Enter');
    await bill.expectBreakdown('100.00', '10.00', '90.00');
  });
});
