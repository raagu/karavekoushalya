import { expect, test } from "@playwright/test";
import { guidanceRegistration } from "../src/guidanceContent";
import { testGuidanceEndpoint } from "./guidanceFixture";

for (const lang of ["kn", "en"] as const) {
  test(`${lang} guidance registration opens onsite and submits with optional fields blank`, async ({ page }) => {
    const submissions: URLSearchParams[] = [];
    await page.route(testGuidanceEndpoint, async (route) => {
      expect(route.request().method()).toBe("POST");
      submissions.push(new URLSearchParams(route.request().postData() ?? ""));
      await route.fulfill({
        contentType: "text/html; charset=utf-8",
        body: "<h1>Test confirmation</h1>",
      });
    });
    await page.goto(`/${lang}/join/`);
    await page.getByTestId("register-mentee").click();
    await expect(page).toHaveURL(new RegExp(`/${lang}/guidance-registration/$`));
    const form = page.locator("#guidance-registration");
    await expect(form).toHaveAttribute("action", testGuidanceEndpoint);
    await expect(form.locator("input:not([type=hidden]):not([type=file]), select")).toHaveCount(8);
    await expect(form.locator('input[type="file"]')).toBeVisible();
    await expect(form.locator("[required]")).toHaveCount(5);
    for (const name of ["email", "qualification", "district"]) {
      await expect(form.locator(`[name=${name}]`)).toHaveValue("");
      await expect(form.locator(`[name=${name}]`)).not.toHaveAttribute("required");
    }
    const button = form.getByRole("button", { name: guidanceRegistration.submit[lang] });
    await button.click();
    expect(submissions).toHaveLength(0);
    await form.locator("[name=name]").fill("Test Candidate");
    await form.locator("[name=mobile]").fill("9876543210");
    await form.locator("[name=stage]").selectOption("studying");
    await form.locator("[name=goal]").selectOption("job-skills");
    await form.locator("[name=preferredLanguage]").selectOption(lang);
    await button.click();
    await expect(page.getByRole("heading", { name: "Test confirmation" })).toBeVisible();
    expect(submissions).toHaveLength(1);
    expect(Object.fromEntries(submissions[0])).toMatchObject({
      name: "Test Candidate", mobile: "9876543210", email: "", stage: "studying",
      goal: "job-skills", preferredLanguage: lang, qualification: "", district: "", lang,
      resumePdf: "",
    });
    expect(submissions[0].get("requestId")).toMatch(/^[0-9a-f-]{36}$/);
  });
}

test("the registration sends one optional PDF and lets applicants remove a rejected file", async ({ page }) => {
  const pdf = Buffer.from("%PDF-1.7\n%%EOF\n");
  let submitted = "";
  await page.route(testGuidanceEndpoint, async (route) => {
    submitted = new URLSearchParams(route.request().postData() ?? "").get("resumePdf") ?? "";
    await route.fulfill({ contentType: "text/html", body: "<h1>Test PDF submission</h1>" });
  });
  await page.goto("/en/guidance-registration/");
  const form = page.locator("#guidance-registration");
  await form.locator("[name=name]").fill("Test Candidate");
  await form.locator("[name=mobile]").fill("9876543210");
  await form.locator("[name=stage]").selectOption("studying");
  await form.locator("[name=goal]").selectOption("job-skills");
  await form.locator("[name=preferredLanguage]").selectOption("en");

  const file = form.getByLabel("Upload résumé (optional)");
  const button = form.getByRole("button", { name: "Submit registration" });
  await file.setInputFiles({ name: "oversize.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(2_000_001) });
  await expect(file).toHaveAttribute("aria-invalid", "true");
  await button.click();
  await expect(file).toBeFocused();
  expect(submitted).toBe("");
  await form.getByRole("button", { name: "Remove résumé" }).click();
  await expect(file).toHaveValue("");
  await expect(file).not.toHaveAttribute("aria-invalid");

  await file.setInputFiles({ name: "resume.pdf", mimeType: "application/pdf", buffer: pdf });
  await expect(form.locator("[name=resumePdf]")).toHaveValue(pdf.toString("base64url"));
  await button.click();
  await expect(page.getByRole("heading", { name: "Test PDF submission" })).toBeVisible();
  expect(submitted).toBe(pdf.toString("base64url"));
});

test("the guidance page stays readable on a narrow phone and switches language on the same route", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 880 });
  await page.goto("/kn/guidance-registration/");
  await expect(page.locator("main h1")).toHaveText(guidanceRegistration.title.kn);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  // The language button remains visible independently of the compact menu.
  await page.getByRole("link", { name: "English", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/guidance-registration\/$/);
  await expect(page.locator("main h1")).toHaveText(guidanceRegistration.title.en);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
});
