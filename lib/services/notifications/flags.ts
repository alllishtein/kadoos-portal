function flag(name: string, defaultValue: boolean): boolean {
  const raw = process.env[name];
  if (raw == null || raw === "") return defaultValue;
  return !["0", "false", "no", "off"].includes(raw.toLowerCase());
}

export function isInAppNotificationsEnabled(): boolean {
  return flag("NOTIFICATIONS_IN_APP_ENABLED", true);
}

export function isSmsNotificationsEnabled(): boolean {
  return flag("NOTIFICATIONS_SMS_ENABLED", true);
}

export function isEmailNotificationsEnabled(): boolean {
  return flag("NOTIFICATIONS_EMAIL_ENABLED", true);
}
