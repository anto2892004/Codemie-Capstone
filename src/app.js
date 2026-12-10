import { BillController } from "./bill-controller.js";
import { BillRenderer } from "./bill-renderer.js";

function requireElement(doc, id) {
  const element = doc.getElementById(id);
  if (element === null || element === undefined) throw new Error(`Missing element: ${id}`);
  return element;
}

/** Composition root: finds the ten page elements by id, builds the renderer and controller, and binds the click. */
export function createApp(doc) {
  const priceInput = requireElement(doc, "price-input");
  const quantityInput = requireElement(doc, "quantity-input");
  const discountInput = requireElement(doc, "discount-input");
  const calculateButton = requireElement(doc, "calculate-button");
  const priceErrorElement = requireElement(doc, "price-error");
  const quantityErrorElement = requireElement(doc, "quantity-error");
  const discountErrorElement = requireElement(doc, "discount-error");
  const resultsElement = requireElement(doc, "results");
  const subtotalElement = requireElement(doc, "subtotal-output");
  const discountAmountElement = requireElement(doc, "discount-output");
  const finalTotalElement = requireElement(doc, "final-output");
  const renderer = new BillRenderer({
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
  });
  const controller = new BillController({ priceInput, quantityInput, discountInput, calculateButton, renderer });
  controller.bind();
  return controller;
}

if (typeof document !== "undefined") createApp(document);
