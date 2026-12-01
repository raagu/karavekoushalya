export const supportNameMaxLength = 120;

export function validateSupportEndpoint(value: string): string {
  if (!value) return "";
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(value)) {
    throw new Error("Use the published Google Apps Script web app /exec URL");
  }
  return value;
}

const publishedSupportEndpoint =
  "https://script.google.com/macros/s/AKfycbxFh-L-0XASoYNuvXSWyL-NzWfsaHSLEpCm_eVmgnlOuknUrgqo8_Dv9U-u_aZpsToIQg/exec";

export const supportEndpoint = validateSupportEndpoint(
  (import.meta.env?.VITE_AGRAHA_SUPPORT_URL ?? publishedSupportEndpoint).trim(),
);
