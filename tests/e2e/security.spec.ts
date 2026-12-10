import { test, expect } from '@playwright/test';
import { BillPage, MESSAGES } from './bill-page';

const Q = ''';

test.describe('Security and CSP compatibility (NFR-1)', () => {
  test('page keeps strict CSP, makes no external requests and raises no console errors', { tag: ['@NFR-1'] }, async ({ page }) => {
    const requests: string[] = [];
    const consoleErrors: string[] = [];
    page.on('request', (r) => requests.push(r.url()));
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    page.on('pageerror', (e) => consoleErrors.push(String(e)));
    const bill = new BillPage(page);
    await bill.open();
    await bill.calculate('50.00', '2', '10');
    await bill.expectBreakdown('100.00', '10.00', '90.00');
    const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
    expect(csp).toContain(`default-src ${Q}none${Q}`);
    expect(csp).toContain(`script-src ${Q}self${Q}`);
    expect(csp).toContain(`connect-src ${Q}none${Q}`);
    expect(requests.filter((u) => !u.startsWith('http://127.0.0.1') && !u.startsWith('data:'))).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('invalid discount text is never rendered as HTML', { tag: ['@NFR-1'] }, async ({ page }) => {
    const bill = new BillPage(page);
    await bill.open();
    await bill.calculate('10', '1', '<b id="injected">10</b>');
    await expect(bill.discountError).toHaveText(MESSAGES.M7);
    await expect(page.locator('#injected')).toHaveCount(0);
  });
});
