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
    await expect(form.locator("input:not([type=hidden]), select")).toHaveCount(8);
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
    });
    expect(submissions[0].get("requestId")).toMatch(/^[0-9a-f-]{36}$/);
  });
}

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
