/** Computes the total in integer cents; a non-BigInt argument is a programmer error. */
export function calculateTotalCents(priceCents, quantity) {
  if (typeof priceCents !== "bigint" || typeof quantity !== "bigint") {
    throw new TypeError("calculateTotalCents expects two BigInt arguments");
  }
  return priceCents * quantity;
}
