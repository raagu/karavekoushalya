export function validateAppsScriptEndpoint(value: string): string {
  if (!value || /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(value))
    return value;
  throw new Error("Use the published Google Apps Script web app /exec URL");
}
