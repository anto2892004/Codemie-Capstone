import { BillController } from "./bill-controller.js";
import { BillRenderer } from "./bill-renderer.js";

function requireElement(doc, id) {
  const element = doc.getElementById(id);
  if (element === null || element === undefined) throw new Error(`Missing element: ${id}`);
  return element;
}

/** Composition root: finds the six page elements by id, builds the renderer and controller, and binds the click. */
export function createApp(doc) {
  const priceInput = requireElement(doc, "price-input");
  const quantityInput = requireElement(doc, "quantity-input");
  const calculateButton = requireElement(doc, "calculate-button");
  const priceErrorElement = requireElement(doc, "price-error");
  const quantityErrorElement = requireElement(doc, "quantity-error");
  const totalElement = requireElement(doc, "total-output");
  const renderer = new BillRenderer({ priceInput, quantityInput, priceErrorElement, quantityErrorElement, totalElement });
  const controller = new BillController({ priceInput, quantityInput, calculateButton, renderer });
  controller.bind();
  return controller;
}

if (typeof document !== "undefined") createApp(document);
