import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { expect, test } from "@playwright/test";

const code = readFileSync(new URL("../apps-script/Code.gs", import.meta.url), "utf8");
const requestId = "de305d54-75b4-431b-adb2-eb6b9e546014";

function fakeAppsScript({
  privateResults = true,
  failSubmit = false,
  linkedSheet = true,
  canOpenForm = true,
} = {}) {
  const accepted: string[] = [];
  const logs: string[] = [];
  const cache = new Map<string, string>();
  let nameResponse = "";
  const sandbox = {
    console: { error: (message: string) => logs.push(message), warn() {} },
    Logger: { log: (message: string) => logs.push(message) },
    HtmlService: {
      createHtmlOutput: (html: string) => ({
        html,
        setTitle() { return this; },
        addMetaTag() { return this; },
      }),
    },
    PropertiesService: {
      getScriptProperties: () => ({ getProperty: () => "campaignForm" }),
    },
    CacheService: {
      getScriptCache: () => ({
        get: (key: string) => cache.get(key),
        put: (key: string, value: string) => cache.set(key, value),
      }),
    },
    LockService: {
      getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }),
    },
    FormApp: {
      ItemType: { TEXT: "TEXT" },
      DestinationType: { SPREADSHEET: "SPREADSHEET" },
      openById: (id: string) => {
        expect(id).toBe("campaignForm");
        if (!canOpenForm) throw new Error("Mock form access denied");
        return {
          isAcceptingResponses: () => true,
          collectsEmail: () => false,
          hasLimitOneResponsePerUser: () => false,
          isPublishingSummary: () => !privateResults,
          getDestinationType: () => linkedSheet ? "SPREADSHEET" : null,
          getItems: () => [{
            getType: () => "TEXT",
            asTextItem: () => ({
              isRequired: () => true,
              getTitle: () => "ನಿಮ್ಮ ಹೆಸರು",
              createResponse: (name: string) => name,
            }),
          }],
          createResponse: () => ({
            withItemResponse(name: string) {
              nameResponse = name;
              return this;
            },
            submit() {
              if (failSubmit) throw new Error("Mock Google error");
              accepted.push(nameResponse);
            },
          }),
        };
      },
    },
  };
  const handlers = runInNewContext(code + "\n({ checkCampaignForm, doGet, doPost })", sandbox);
  return {
    accepted,
    logs,
    check: () => handlers.checkCampaignForm(),
    get: () => handlers.doGet({ parameter: { lang: "en" } }).html as string,
    post: (name: string, lang = "en") => handlers.doPost({
      parameter: { name, lang, requestId },
      contentLength: 200,
      postData: {},
    }).html as string,
  };
}

test("opening the public URL and checking the form settings leave responses untouched", () => {
  const script = fakeAppsScript();
  expect(() => script.check()).not.toThrow();
  expect(script.logs.join("\n")).toContain("A response sheet is linked.");
  const html = script.get();
  expect(html).toContain('<h1 lang="kn">ಆಗ್ರಹ ಅಭಿಯಾನ</h1>');
  expect(html).toContain("Record your support on the campaign page.");
  expect(script.accepted).toEqual([]);
});

test("the owner check reports form access and sheet linkage problems without submitting", () => {
  const inaccessible = fakeAppsScript({ canOpenForm: false });
  expect(() => inaccessible.check()).toThrow("Check AGRAHA_FORM_ID against the /edit URL");
  expect(inaccessible.accepted).toEqual([]);
  const unlinked = fakeAppsScript({ linkedSheet: false });
  expect(() => unlinked.check()).toThrow("Link the response sheet");
  expect(unlinked.accepted).toEqual([]);
});

test("a Unicode name saves one response and a retry can reuse the confirmation", () => {
  const script = fakeAppsScript();
  const name = "ಪರೀಕ್ಷಾ ಹೆಸರು";
  const html = script.post("  " + name + "  ", "kn");
  expect(html).toContain('<h1 lang="kn">ಆಗ್ರಹ ಅಭಿಯಾನ</h1>');
  expect(html).toContain("ನಿಮ್ಮ ಬೆಂಬಲವನ್ನು ದಾಖಲಿಸಲಾಗಿದೆ");
  expect(html).not.toContain(name);
  expect(html).toContain("https://karavekoushalya.com/kn/december-12/");
  expect(script.post(name)).toContain("Your support has been recorded.");
  expect(script.accepted).toEqual([name]);
});

test("invalid data, unsafe form settings and Google errors never confirm a save", () => {
  const script = fakeAppsScript();
  for (const name of [" ", "9", "=Formula", "-Formula", "<script>", "A\nB", "a".repeat(121)]) {
    expect(script.post(name)).toContain("Enter your name");
  }
  expect(script.accepted).toEqual([]);
  for (const settings of [
    { privateResults: false, failSubmit: false },
    { privateResults: true, failSubmit: true },
  ]) {
    const unavailable = fakeAppsScript(settings);
    if (!settings.privateResults) expect(() => unavailable.check()).toThrow();
    expect(unavailable.post("Example Name")).toContain("couldn’t confirm");
    expect(unavailable.accepted).toEqual([]);
    expect(unavailable.logs.join("\n")).not.toContain("Example Name");
    expect(unavailable.logs.join("\n")).toContain(
      settings.failSubmit ? "saving the Google Forms response" : "checking the campaign form",
    );
  }
});
