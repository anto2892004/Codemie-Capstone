const TOTAL_LABEL = "Total Amount: ";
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

/** Owns every visible change on the page. Uses `textContent` only and never writes an input value. */
export class BillRenderer {
  #priceInput;
  #quantityInput;
  #priceErrorElement;
  #quantityErrorElement;
  #totalElement;

  constructor({ priceInput, quantityInput, priceErrorElement, quantityErrorElement, totalElement }) {
    this.#priceInput = priceInput;
    this.#quantityInput = quantityInput;
    this.#priceErrorElement = priceErrorElement;
    this.#quantityErrorElement = quantityErrorElement;
    this.#totalElement = totalElement;
  }

  /** Shows `Total Amount: <text>` and clears both messages. */
  showTotal(text) {
    this.#totalElement.textContent = TOTAL_LABEL + text;
    this.#totalElement.hidden = false;
    clearMessage(this.#priceErrorElement, this.#priceInput);
    clearMessage(this.#quantityErrorElement, this.#quantityInput);
  }

  /** Clears the total, then shows each non-null message next to its input and clears the other. */
  showErrors({ priceMessage, quantityMessage }) {
    this.#totalElement.textContent = "";
    this.#totalElement.hidden = true;
    this.#showOrClear(this.#priceErrorElement, this.#priceInput, priceMessage);
    this.#showOrClear(this.#quantityErrorElement, this.#quantityInput, quantityMessage);
  }

  #showOrClear(element, input, message) {
    if (message === null) clearMessage(element, input);
    else showMessage(element, input, message);
  }
}
