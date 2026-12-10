import { validatePrice, validateQuantity, validateDiscount } from "./input-validator.js";
import { calculateBillBreakdownCents } from "./bill-calculator.js";
import { formatCents } from "./money-formatter.js";

/** Handles the Calculate click: validates all inputs, then asks the renderer to show a breakdown or messages. Stateless. */
export class BillController {
  #priceInput;
  #quantityInput;
  #discountInput;
  #calculateButton;
  #renderer;

  constructor({ priceInput, quantityInput, discountInput, calculateButton, renderer }) {
    this.#priceInput = priceInput;
    this.#quantityInput = quantityInput;
    this.#discountInput = discountInput;
    this.#calculateButton = calculateButton;
    this.#renderer = renderer;
  }

  /** Adds exactly one click listener to the Calculate button. */
  bind() {
    this.#calculateButton.addEventListener("click", () => this.handleCalculateClick());
  }

  /** Reads all three values (never writes them), validates all, then shows the breakdown or the messages. */
  handleCalculateClick() {
    const price = validatePrice(this.#priceInput.value);
    const quantity = validateQuantity(this.#quantityInput.value);
    const discount = validateDiscount(this.#discountInput.value);
    if (price.isValid && quantity.isValid && discount.isValid) {
      const { subtotalCents, discountAmountCents, finalTotalCents } = calculateBillBreakdownCents(
        price.cents,
        quantity.quantity,
        discount.basisPoints,
      );
      this.#renderer.showBreakdown({
        subtotalText: formatCents(subtotalCents),
        discountText: formatCents(discountAmountCents),
        finalText: formatCents(finalTotalCents),
      });
      return;
    }
    this.#renderer.showErrors({
      priceMessage: price.isValid ? null : price.message,
      quantityMessage: quantity.isValid ? null : quantity.message,
      discountMessage: discount.isValid ? null : discount.message,
    });
  }
}
