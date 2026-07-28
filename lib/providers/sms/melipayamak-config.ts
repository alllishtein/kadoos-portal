/**
 * Console REST token (URL path segment after /api/send/shared|otp|simple/).
 * Optional — from console.melipayamak.com sample URL if OTP console is enabled.
 */
export function resolveMelipayamakConsoleToken(): string | undefined {
  const candidates = [
    process.env.MELIPAYAMAK_CONSOLE_TOKEN,
    process.env.MELIPAYAMAK_OTP_TOKEN,
  ];
  for (const raw of candidates) {
    const value = raw?.trim();
    if (value) return value.replace(/-/g, "");
  }
  return undefined;
}

/**
 * Panel REST credentials (rest.payamak-panel.com).
 * Password = API Key from پنل → توسعه‌دهندگان → وب‌سرویس.
 */
export function resolveMelipayamakPanelCredentials():
  | { username: string; password: string }
  | undefined {
  const username = process.env.MELIPAYAMAK_USERNAME?.trim();
  const password = (
    process.env.MELIPAYAMAK_PANEL_API_KEY ??
    process.env.MELIPAYAMAK_PASSWORD ??
    process.env.MELIPAYAMAK_API_KEY
  )?.trim();
  if (!username || !password) return undefined;
  return { username, password };
}
