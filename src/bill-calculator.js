/** Computes the total in integer cents; a non-BigInt argument is a programmer error. */
export function calculateTotalCents(priceCents, quantity) {
  if (typeof priceCents !== "bigint" || typeof quantity !== "bigint") {
    throw new TypeError("calculateTotalCents expects two BigInt arguments");
  }
  return priceCents * quantity;
}

const BASIS_POINTS_DIVISOR = 10000n;
const HALF_DIVISOR = BASIS_POINTS_DIVISOR / 2n;

/**
 * Computes subtotal, discount amount and final total in integer cents.
 * The discount amount is rounded to the nearest cent, half-up (OD-1 default).
 * A non-BigInt argument is a programmer error.
 */
export function calculateBillBreakdownCents(priceCents, quantity, discountBasisPoints) {
  if (typeof priceCents !== "bigint" || typeof quantity !== "bigint" || typeof discountBasisPoints !== "bigint") {
    throw new TypeError("calculateBillBreakdownCents expects three BigInt arguments");
  }
  const subtotalCents = priceCents * quantity;
  const discountAmountCents = (subtotalCents * discountBasisPoints + HALF_DIVISOR) / BASIS_POINTS_DIVISOR;
  const finalTotalCents = subtotalCents - discountAmountCents;
  return { subtotalCents, discountAmountCents, finalTotalCents };
}
