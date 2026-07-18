type WebsiteLogLevel = "info" | "warn" | "error";

type WebsiteLogFields = Record<string, string | number | boolean | null | undefined>;

/**
 * Lightweight structured logging for Website public / CMS paths.
 * Avoids PII; safe for production stdout aggregation.
 */
export function websiteLog(
  level: WebsiteLogLevel,
  event: string,
  fields: WebsiteLogFields = {},
) {
  const payload = {
    scope: "website",
    level,
    event,
    ts: new Date().toISOString(),
    ...fields,
  };
  const line = JSON.stringify(payload);
  if (level === "error") {
    console.error(line);
    return;
  }
  if (level === "warn") {
    console.warn(line);
    return;
  }
  console.info(line);
}
