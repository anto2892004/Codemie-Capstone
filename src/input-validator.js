import { VALIDATION_MESSAGES } from "./validation-messages.js";

export const MAX_PRICE_CENTS = 100000000n;
export const MAX_QUANTITY = 10000n;
export const MAX_DISCOUNT_BASIS_POINTS = 10000n;

const MAX_WHOLE_DIGITS_PRICE = 7;
const MAX_DIGITS_QUANTITY = 5;
const MAX_WHOLE_DIGITS_DISCOUNT = 3;
const PRICE_FORMAT = /^([0-9]+)(?:\.([0-9]{1,2}))?$/;
const QUANTITY_FORMAT = /^[0-9]+$/;
const LEADING_ZEROS = /^0+/;

function invalid(messageId) {
  return { isValid: false, messageId, message: VALIDATION_MESSAGES[messageId] };
}

function trimmedText(raw) {
  return typeof raw === "string" ? raw.trim() : "";
}

/** Validates a raw price string; returns `{ isValid: true, cents }` or `{ isValid: false, messageId, message }`. */
export function validatePrice(raw) {
  const text = trimmedText(raw);
  if (text === "") return invalid("M-1");
  const match = PRICE_FORMAT.exec(text);
  if (match === null) return invalid("M-3");
  const wholeStripped = match[1].replace(LEADING_ZEROS, "");
  const fraction = match[2] ?? "";
  if (wholeStripped.length > MAX_WHOLE_DIGITS_PRICE) return invalid("M-5");
  const cents = BigInt(wholeStripped + fraction.padEnd(2, "0"));
  if (cents === 0n) return invalid("M-3");
  if (cents > MAX_PRICE_CENTS) return invalid("M-5");
  return { isValid: true, cents };
}

/** Validates a raw quantity string; returns `{ isValid: true, quantity }` or `{ isValid: false, messageId, message }`. */
export function validateQuantity(raw) {
  const text = trimmedText(raw);
  if (text === "") return invalid("M-2");
  if (!QUANTITY_FORMAT.test(text)) return invalid("M-4");
  const wholeStripped = text.replace(LEADING_ZEROS, "");
  if (wholeStripped.length > MAX_DIGITS_QUANTITY) return invalid("M-6");
  const quantity = BigInt(wholeStripped === "" ? "0" : wholeStripped);
  if (quantity === 0n) return invalid("M-4");
  if (quantity > MAX_QUANTITY) return invalid("M-6");
  return { isValid: true, quantity };
}

/**
 * Validates a raw discount percentage string (optional; blank means 0%).
 * Returns `{ isValid: true, isBlank, basisPoints }` (percent * 100 as BigInt, e.g. 10.25% is 1025n)
 * or `{ isValid: false, messageId, message }`.
 */
export function validateDiscount(raw) {
  const text = trimmedText(raw);
  if (text === "") return { isValid: true, isBlank: true, basisPoints: 0n };
  const match = PRICE_FORMAT.exec(text);
  if (match === null) return invalid("M-7");
  const wholeStripped = match[1].replace(LEADING_ZEROS, "");
  const fraction = match[2] ?? "";
  if (wholeStripped.length > MAX_WHOLE_DIGITS_DISCOUNT) return invalid("M-7");
  const basisPoints = BigInt(wholeStripped + fraction.padEnd(2, "0") || "0");
  if (basisPoints > MAX_DISCOUNT_BASIS_POINTS) return invalid("M-7");
  return { isValid: true, isBlank: false, basisPoints };
}
