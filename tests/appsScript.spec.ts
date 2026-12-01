import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { expect, test } from "@playwright/test";

const code = readFileSync(new URL("../apps-script/Code.gs", import.meta.url), "utf8");
const requestId = "de305d54-75b4-431b-adb2-eb6b9e546014";

function fakeAppsScript(settings = { privateResults: true, failSubmit: false }) {
  const accepted: string[] = [];
  const cache = new Map<string, string>();
  let nameResponse = "";
  const sandbox = {
    console: { error() {}, warn() {}, log() {} },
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
      openById: (id: string) => {
        expect(id).toBe("campaignForm");
        return {
          isAcceptingResponses: () => true,
          collectsEmail: () => false,
          hasLimitOneResponsePerUser: () => false,
          isPublishingSummary: () => !settings.privateResults,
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
              if (settings.failSubmit) throw new Error("Mock Google error");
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
  expect(script.get()).toContain("Record your support on the campaign page.");
  expect(script.accepted).toEqual([]);
});

test("a Unicode name saves one response and a retry can reuse the confirmation", () => {
  const script = fakeAppsScript();
  const name = "ಪರೀಕ್ಷಾ ಹೆಸರು";
  const html = script.post("  " + name + "  ", "kn");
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
  }
});
