import { validateAppsScriptEndpoint } from "./appsScriptEndpoint";

const publishedGuidanceEndpoint =
  "https://script.google.com/macros/s/AKfycbxyS3bfZZaX81TNdDNklCFoOJ-ClHIbU1keSJpzmmfVew41BH_sinNLaIOTbP0nhjETRg/exec";

export const guidanceEndpoint = validateAppsScriptEndpoint(
  (import.meta.env?.VITE_GUIDANCE_REGISTRATION_URL ?? publishedGuidanceEndpoint).trim(),
);
