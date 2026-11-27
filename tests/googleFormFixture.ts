import type { BrowserContext } from "@playwright/test";

// No browser check submits data to the real support form. Only the embedded
// document is substituted; its actual URL and the new-tab link are asserted.
export async function isolateGoogleForms(context: BrowserContext) {
  await context.route("https://docs.google.com/forms/**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "text/html; charset=utf-8",
      body: '<!doctype html><html lang="en"><head><title>Support form preview</title></head><body><main><h1>Support form preview</h1><p>No responses are collected by this test document.</p></main></body></html>',
    }),
  );
}
