import { expect, Locator, Page } from '@playwright/test';

export const MESSAGES = {
  M1: 'Enter the item price.',
  M2: 'Enter the item quantity.',
  M3: 'Item price must be a number greater than 0 with up to 2 decimal places.',
  M4: 'Item quantity must be a whole number greater than 0.',
  M5: 'Item price must not exceed 1,000,000.00.',
  M6: 'Item quantity must not exceed 10,000.',
  M7: 'Discount must be a number from 0 to 100 with up to 2 decimal places.',
} as const;

export class BillPage {
  readonly price: Locator;
  readonly quantity: Locator;
  readonly discount: Locator;
  readonly button: Locator;
  readonly priceError: Locator;
  readonly quantityError: Locator;
  readonly discountError: Locator;
  readonly results: Locator;
  readonly subtotal: Locator;
  readonly discountAmount: Locator;
  readonly finalTotal: Locator;

  constructor(readonly page: Page) {
    this.price = page.locator('#price-input');
    this.quantity = page.locator('#quantity-input');
    this.discount = page.locator('#discount-input');
    this.button = page.locator('#calculate-button');
    this.priceError = page.locator('#price-error');
    this.quantityError = page.locator('#quantity-error');
    this.discountError = page.locator('#discount-error');
    this.results = page.locator('#results');
    this.subtotal = page.locator('#subtotal-output');
    this.discountAmount = page.locator('#discount-output');
    this.finalTotal = page.locator('#final-output');
  }

  async open(): Promise<void> {
    await this.page.goto('/index.html');
  }

  async calculate(price: string, quantity: string, discount?: string): Promise<void> {
    await this.price.fill(price);
    await this.quantity.fill(quantity);
    await this.discount.fill(discount ?? '');
    await this.button.click();
  }

  async expectBreakdown(subtotal: string, discountAmount: string, finalTotal: string): Promise<void> {
    await expect(this.results).toBeVisible();
    await expect(this.subtotal).toHaveText(subtotal);
    await expect(this.discountAmount).toHaveText(discountAmount);
    await expect(this.finalTotal).toHaveText(finalTotal);
    await expect(this.priceError).toBeHidden();
    await expect(this.quantityError).toBeHidden();
    await expect(this.discountError).toBeHidden();
  }

  async expectResultsClearedAndHidden(): Promise<void> {
    await expect(this.results).toBeHidden();
    await expect(this.subtotal).toHaveText('');
    await expect(this.discountAmount).toHaveText('');
    await expect(this.finalTotal).toHaveText('');
  }
}
