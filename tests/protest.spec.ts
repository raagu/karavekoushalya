import { expect, test } from "@playwright/test";
import { isolateGoogleForms } from "./googleFormFixture";
import { protestSupportFormUrl, supportFormLinks } from "../src/protestContent";

test.beforeEach(async ({ context }) => {
  await isolateGoogleForms(context);
});

test("campaign support uses a dedicated published Google Form", () => {
  expect(protestSupportFormUrl).toMatch(
    /^https:\/\/docs\.google\.com\/forms\/d\/(?:e\/)?[A-Za-z0-9_-]+\/viewform/,
  );
});

test("form links reject unsafe destinations and remove prefilled values", () => {
  for (const url of [
    "javascript:alert(1)",
    "http://docs.google.com/forms/d/e/test/viewform",
    "https://docs.google.com.evil.example/forms/d/e/test/viewform",
    "https://docs.google.com/spreadsheets/d/test/edit",
    "https://docs.google.com/forms/d/e/test/edit",
    "https://person:secret@docs.google.com/forms/d/e/test/viewform",
  ])
    expect(() => supportFormLinks(url, "en")).toThrow();
  const urls = supportFormLinks(
    "https://docs.google.com/forms/d/e/test/viewform?entry.123=private&usp=sharing#fragment",
    "kn",
  )!;
  expect(urls.responder).toBe(
    "https://docs.google.com/forms/d/e/test/viewform?hl=kn",
  );
  expect(urls.embed).toBe(
    "https://docs.google.com/forms/d/e/test/viewform?hl=kn&embedded=true",
  );
  expect(supportFormLinks("", "en")).toBeNull();
});

for (const lang of ["kn", "en"] as const) {
  test(`${lang} campaign explains the march and embeds support with an accessible fallback`, async ({
    page,
  }) => {
    const errors: string[] = [];
    const writes: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("request", (request) => {
      if (!["GET", "HEAD", "OPTIONS"].includes(request.method()))
        writes.push(request.url());
    });
    await page.goto(`/${lang}/december-12/`);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.locator("main h1")).toHaveCount(1);
    await expect(page.locator("main time")).toHaveAttribute(
      "datetime",
      "2026-12-12",
    );
    await expect(page.locator("main")).toContainText(
      lang === "en" ? "T. A. Narayana Gowda" : "ಟಿ ಎ ನಾರಾಯಣ ಗೌಡರು",
    );
    await expect(page.locator("main")).toContainText(
      lang === "en"
        ? "Personal details are kept private"
        : "ವೈಯಕ್ತಿಕ ವಿವರಗಳನ್ನು ಖಾಸಗಿಯಾಗಿ",
    );
    const button = page.locator('main a[href="#support-form"]');
    await button.click();
    await expect(page.locator("#support-form")).toBeFocused();
    await expect(page).toHaveURL(new RegExp(`/${lang}/december-12/$`));
    const links = supportFormLinks(protestSupportFormUrl, lang)!;
    const iframe = page.getByTestId("support-form-frame");
    await expect(iframe).toHaveAttribute("src", links.embed);
    await expect(iframe).toHaveAttribute("title", /.+/);
    await expect(
      page
        .frameLocator('[data-testid="support-form-frame"]')
        .getByRole("heading", { name: "Support form preview" }),
    ).toBeVisible();
    const fallback = page.getByTestId("support-form-fallback");
    await expect(fallback).toHaveAttribute("href", links.responder);
    await expect(fallback).toHaveAttribute("target", "_blank");
    await expect(fallback).toHaveAttribute("rel", "noopener noreferrer");
    const opened = page.waitForEvent("popup");
    await fallback.click();
    const popup = await opened;
    await expect(popup).toHaveURL(links.responder);
    await popup.close();
    // This site never reads fields or claims that an iframe load recorded support.
    await expect(
      page.locator("main input, main form, main textarea"),
    ).toHaveCount(0);
    expect(writes).toEqual([]);
    expect(errors).toEqual([]);
    await page
      .getByRole("link", {
        name: lang === "en" ? "ಕನ್ನಡ" : "English",
        exact: true,
      })
      .click();
    const nextLang = lang === "en" ? "kn" : "en";
    await expect(page).toHaveURL(new RegExp(`/${nextLang}/december-12/$`));
    await expect(iframe).toHaveAttribute(
      "src",
      supportFormLinks(protestSupportFormUrl, nextLang)!.embed,
    );
  });
}

test("campaign fits phone and desktop widths without hiding its form fallback", async ({
  page,
}) => {
  for (const lang of ["kn", "en"]) {
    await page.goto(`/${lang}/december-12/`);
    for (const width of [320, 390, 768, 961, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        `${lang} at ${width}px`,
      ).toBe(false);
      await expect(page.getByTestId("support-form-fallback")).toBeVisible();
    }
  }
});
