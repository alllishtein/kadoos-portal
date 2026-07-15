const IRAN_MOBILE_RE = /^09\d{9}$/;

/**
 * Normalize Iranian mobile numbers to `09xxxxxxxxx`.
 * Accepts leading +98 / 98 / 0 variants and strips spaces/dashes.
 */
export function normalizeMobile(input: string): string {
  let digits = input.replace(/[\s\-()]/g, "");

  if (digits.startsWith("+98")) {
    digits = `0${digits.slice(3)}`;
  } else if (digits.startsWith("98") && digits.length === 12) {
    digits = `0${digits.slice(2)}`;
  } else if (digits.startsWith("9") && digits.length === 10) {
    digits = `0${digits}`;
  }

  return digits;
}

export function isValidIranMobile(mobile: string): boolean {
  return IRAN_MOBILE_RE.test(mobile);
}

export function assertIranMobile(input: string): string {
  const mobile = normalizeMobile(input);
  if (!isValidIranMobile(mobile)) {
    throw new Error("INVALID_MOBILE");
  }
  return mobile;
}
