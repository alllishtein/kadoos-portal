/** Mask mobile: keep first 2 + last 2 digits. */
export function maskMobile(mobile: string): string {
  const digits = mobile.replace(/\D/g, "");
  if (digits.length < 4) return "****";
  const head = digits.slice(0, 2);
  const tail = digits.slice(-2);
  return `${head}${"*".repeat(Math.max(4, digits.length - 4))}${tail}`;
}

/** Mask email: a***@domain. */
export function maskEmail(email: string): string {
  const trimmed = email.trim();
  const at = trimmed.indexOf("@");
  if (at <= 0) return "***@***";
  const local = trimmed.slice(0, at);
  const domain = trimmed.slice(at + 1);
  const first = local.charAt(0) || "*";
  return `${first}***@${domain || "***"}`;
}
