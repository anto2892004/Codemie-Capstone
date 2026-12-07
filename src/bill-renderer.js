const ARIA_INVALID = "aria-invalid";

function showMessage(element, input, message) {
  element.textContent = message;
  element.hidden = false;
  input.setAttribute(ARIA_INVALID, "true");
}

function clearMessage(element, input) {
  element.textContent = "";
  element.hidden = true;
  input.removeAttribute(ARIA_INVALID);
}

/** Owns every visible change on the page. Uses textContent only and never writes an input value. */
export class BillRenderer {
  #priceInput;
  #quantityInput;
  #discountInput;
  #priceErrorElement;
  #quantityErrorElement;
  #discountErrorElement;
  #resultsElement;
  #subtotalElement;
  #discountAmountElement;
  #finalTotalElement;

  constructor({
    priceInput,
    quantityInput,
    discountInput,
    priceErrorElement,
    quantityErrorElement,
    discountErrorElement,
    resultsElement,
    subtotalElement,
    discountAmountElement,
    finalTotalElement,
  }) {
    this.#priceInput = priceInput;
    this.#quantityInput = quantityInput;
    this.#discountInput = discountInput;
    this.#priceErrorElement = priceErrorElement;
    this.#quantityErrorElement = quantityErrorElement;
    this.#discountErrorElement = discountErrorElement;
    this.#resultsElement = resultsElement;
    this.#subtotalElement = subtotalElement;
    this.#discountAmountElement = discountAmountElement;
    this.#finalTotalElement = finalTotalElement;
  }

  /** Shows the subtotal, discount amount and final total, and clears all three messages. */
  showBreakdown({ subtotalText, discountText, finalText }) {
    this.#subtotalElement.textContent = subtotalText;
    this.#discountAmountElement.textContent = discountText;
    this.#finalTotalElement.textContent = finalText;
    this.#resultsElement.hidden = false;
    clearMessage(this.#priceErrorElement, this.#priceInput);
    clearMessage(this.#quantityErrorElement, this.#quantityInput);
    clearMessage(this.#discountErrorElement, this.#discountInput);
  }

  /** Clears and hides the results, then shows each non-null message next to its input and clears the others. */
  showErrors({ priceMessage, quantityMessage, discountMessage }) {
    this.#clearResults();
    this.#showOrClear(this.#priceErrorElement, this.#priceInput, priceMessage);
    this.#showOrClear(this.#quantityErrorElement, this.#quantityInput, quantityMessage);
    this.#showOrClear(this.#discountErrorElement, this.#discountInput, discountMessage);
  }

  #clearResults() {
    this.#subtotalElement.textContent = "";
    this.#discountAmountElement.textContent = "";
    this.#finalTotalElement.textContent = "";
    this.#resultsElement.hidden = true;
  }

  #showOrClear(element, input, message) {
    if (message === null) clearMessage(element, input);
    else showMessage(element, input, message);
  }
}
