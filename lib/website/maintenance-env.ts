/**
 * Edge-safe maintenance flag (no Prisma / Node APIs).
 * Used by middleware and robots.
 */
export function isWebsiteMaintenanceEnvEnabled(): boolean {
  const envFlag = process.env.WEBSITE_MAINTENANCE_MODE?.trim().toLowerCase();
  return envFlag === "1" || envFlag === "true" || envFlag === "yes";
}

export function getWebsiteMaintenanceEnvMessage(): string {
  return (
    process.env.WEBSITE_MAINTENANCE_MESSAGE?.trim() ||
    "وب‌سایت موقتاً در حال به‌روزرسانی است. لطفاً کمی بعد مراجعه کنید."
  );
}
