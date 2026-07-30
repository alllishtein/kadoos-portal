/**
 * Coarse User-Agent classification at query time (ADR-043).
 * Raw UA remains stored; this is presentation-only aggregation.
 */

export type DeviceBrowserBucket = {
  deviceType: "mobile" | "tablet" | "desktop" | "bot" | "unknown";
  browser: string;
};

export function classifyUserAgent(ua: string | null | undefined): DeviceBrowserBucket {
  if (!ua || !ua.trim()) {
    return { deviceType: "unknown", browser: "unknown" };
  }
  const value = ua.toLowerCase();

  const isBot =
    /bot|crawl|spider|slurp|facebookexternalhit|preview|wget|curl|python-requests/i.test(
      value,
    );
  if (isBot) {
    return { deviceType: "bot", browser: "bot" };
  }

  let deviceType: DeviceBrowserBucket["deviceType"] = "desktop";
  if (/ipad|tablet|kindle|silk|(android(?!.*mobile))/i.test(value)) {
    deviceType = "tablet";
  } else if (/mobi|iphone|ipod|android.*mobile|windows phone/i.test(value)) {
    deviceType = "mobile";
  }

  let browser = "other";
  if (value.includes("edg/")) browser = "edge";
  else if (value.includes("opr/") || value.includes("opera")) browser = "opera";
  else if (value.includes("chrome/") && !value.includes("edg/"))
    browser = "chrome";
  else if (value.includes("safari/") && !value.includes("chrome/"))
    browser = "safari";
  else if (value.includes("firefox/")) browser = "firefox";
  else if (value.includes("msie") || value.includes("trident/"))
    browser = "ie";

  return { deviceType, browser };
}
