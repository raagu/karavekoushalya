import { expect, test } from "@playwright/test";
import { validateSupportEndpoint } from "../src/protestSupport";
import { testSupportEndpoint } from "./campaignFixture";

test("campaign accepts only a published Apps Script endpoint", () => {
  expect(validateSupportEndpoint(testSupportEndpoint)).toBe(testSupportEndpoint);
  expect(validateSupportEndpoint("")).toBe("");
  for (const url of [
    "javascript:alert(1)",
    "http://script.google.com/macros/s/test/exec",
    "https://script.google.com.evil.example/macros/s/test/exec",
    "https://docs.google.com/forms/d/e/test/viewform",
    "https://script.google.com/macros/s/test/dev",
    "https://person:secret@script.google.com/macros/s/test/exec",
    testSupportEndpoint + "?name=Test",
    testSupportEndpoint + "#fragment",
  ]) {
    expect(() => validateSupportEndpoint(url)).toThrow();
  }
});

for (const lang of ["kn", "en"] as const) {
  test(`${lang} campaign submits a name through the website button`, async ({ page }) => {
    const name = lang === "kn" ? "ಪರೀಕ್ಷಾ ಹೆಸರು" : "Example Name";
    const submissions: URLSearchParams[] = [];
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route(testSupportEndpoint, async (route) => {
      expect(route.request().method()).toBe("POST");
      submissions.push(new URLSearchParams(route.request().postData()!));
      await route.fulfill({
        contentType: "text/html; charset=utf-8",
        body: "<h1>Support saved locally for this test</h1>",
      });
    });
    await page.goto(`/${lang}/december-12/`);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.locator("main h1")).toHaveCount(1);
    await expect(page.locator("main time")).toHaveAttribute("datetime", "2026-12-12");
    await expect(page.locator("main")).toContainText(
      lang === "en" ? "T. A. Narayana Gowda" : "ಟಿ ಎ ನಾರಾಯಣ ಗೌಡರು",
    );
    await expect(page.locator("main iframe")).toHaveCount(0);
    const form = page.locator("#support-form");
    await expect(form).toHaveAttribute("action", testSupportEndpoint);
    const nameField = form.getByRole("textbox", { name: lang === "kn" ? "ನಿಮ್ಮ ಹೆಸರು" : "Name" });
    const button = form.getByRole("button", { name: lang === "kn" ? "ನನ್ನ ಬೆಂಬಲವಿದೆ" : "I support" });
    await expect(form.getByRole("textbox")).toHaveCount(1);
    await expect(form.getByRole("button")).toHaveCount(1);
    await expect(nameField).toHaveAttribute("required", "");
    await expect(nameField).toBeEditable();

    const details = page.locator("main details");
    await expect(details).toHaveJSProperty("open", false);
    await details.locator("summary").click();
    await expect(details).toContainText(
      lang === "en" ? "National College Grounds" : "ನ್ಯಾಷನಲ್ ಕಾಲೇಜು ಮೈದಾನ",
    );
    await button.click();
    await expect(nameField).toBeFocused();
    expect(submissions).toHaveLength(0);
    await nameField.fill(name);
    await button.click();
    await expect(page.getByRole("heading", { name: "Support saved locally for this test" })).toBeVisible();
    expect(submissions).toHaveLength(1);
    expect(submissions[0].get("name")).toBe(name);
    expect(submissions[0].get("lang")).toBe(lang);
    expect(submissions[0].get("requestId")).toMatch(/^[0-9a-f-]{36}$/);
    expect(errors).toEqual([]);
  });
}

test("both languages fit phone and desktop widths and switch without losing the form", async ({ page }) => {
  await page.goto("/kn/december-12/");
  for (const lang of ["kn", "en"] as const) {
    await expect(page).toHaveURL(new RegExp(`/${lang}/december-12/$`));
    const form = page.locator("#support-form");
    await expect(form.locator('input[name="lang"]')).toHaveValue(lang);
    for (const width of [320, 390, 768, 961, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), `${lang} at ${width}px`).toBe(false);
      await expect(form.getByRole("textbox")).toBeVisible();
      await expect(form.getByRole("button")).toBeVisible();
    }
    if (lang === "kn") {
      await page.getByRole("link", { name: "English", exact: true }).click();
    }
  }
});
