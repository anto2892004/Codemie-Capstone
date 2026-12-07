import { validatePrice, validateQuantity } from "./input-validator.js";
import { calculateTotalCents } from "./bill-calculator.js";
import { formatCents } from "./money-formatter.js";

/** Handles the Calculate click: validates both inputs, then asks the renderer to show a total or messages. Stateless. */
export class BillController {
  #priceInput;
  #quantityInput;
  #calculateButton;
  #renderer;

  constructor({ priceInput, quantityInput, calculateButton, renderer }) {
    this.#priceInput = priceInput;
    this.#quantityInput = quantityInput;
    this.#calculateButton = calculateButton;
    this.#renderer = renderer;
  }

  /** Adds exactly one click listener to the Calculate button. */
  bind() {
    this.#calculateButton.addEventListener("click", () => this.handleCalculateClick());
  }

  /** Reads both values (never writes them), validates both, then shows the total or the messages. */
  handleCalculateClick() {
    const price = validatePrice(this.#priceInput.value);
    const quantity = validateQuantity(this.#quantityInput.value);
    if (price.isValid && quantity.isValid) {
      const totalCents = calculateTotalCents(price.cents, quantity.quantity);
      this.#renderer.showTotal(formatCents(totalCents));
      return;
    }
    this.#renderer.showErrors({
      priceMessage: price.isValid ? null : price.message,
      quantityMessage: quantity.isValid ? null : quantity.message,
    });
  }
}
