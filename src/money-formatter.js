const THOUSANDS_GROUP_PATTERN = /\B(?=(\d{3})+(?!\d))/g;
const MIN_DIGITS = 3;
const FRACTION_DIGITS = 2;

/** Formats BigInt cents as text such as `1,234.50` (`.` decimals, `,` groups, no locale). */
export function formatCents(cents) {
  const digits = cents.toString().padStart(MIN_DIGITS, "0");
  const whole = digits.slice(0, -FRACTION_DIGITS);
  const fraction = digits.slice(-FRACTION_DIGITS);
  return whole.replace(THOUSANDS_GROUP_PATTERN, ",") + "." + fraction;
}
