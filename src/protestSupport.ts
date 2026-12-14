import { validateAppsScriptEndpoint as validateSupportEndpoint } from "./appsScriptEndpoint";

export { validateSupportEndpoint };

export const supportNameMaxLength = 120;

const publishedSupportEndpoint =
  "https://script.google.com/macros/s/AKfycbxFh-L-0XASoYNuvXSWyL-NzWfsaHSLEpCm_eVmgnlOuknUrgqo8_Dv9U-u_aZpsToIQg/exec";

export const supportEndpoint = validateSupportEndpoint(
  (import.meta.env?.VITE_AGRAHA_SUPPORT_URL ?? publishedSupportEndpoint).trim(),
);
