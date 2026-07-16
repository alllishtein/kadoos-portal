const VAR_RE = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g;

/**
 * Substitute `{{var}}` placeholders. Missing vars → warn + leave `{{var}}`.
 * Never throws (fail-open).
 */
export function renderTemplate(
  template: string,
  vars: Record<string, string | number | undefined | null>,
  context?: { eventKey?: string; field?: string },
): string {
  return template.replace(VAR_RE, (_match, name: string) => {
    const value = vars[name];
    if (value === undefined || value === null || value === "") {
      console.warn(
        `[notifications.render] Missing variable "${name}"` +
          (context?.eventKey ? ` eventKey=${context.eventKey}` : "") +
          (context?.field ? ` field=${context.field}` : ""),
      );
      return `{{${name}}}`;
    }
    return String(value);
  });
}
