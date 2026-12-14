import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { expect, test } from "@playwright/test";
import { guidanceRegistration } from "../src/guidanceContent";

const code = readFileSync(new URL("../apps-script/Guidance.gs", import.meta.url), "utf8");
const responder = "https://docs.google.com/forms/d/e/1FAIpQLScMHCEPxy_KMH3bPoVNGKsE6RYbfxFdiDqmg21-0QjoZXK4IA/viewform";
const requestId = "de305d54-75b4-431b-adb2-eb6b9e546014";

function fakeGuidanceForm({ published = responder, linked = true, failSubmit = false } = {}) {
  const submissions: Record<string, string>[] = [];
  const items: TestItem[] = [];
  const properties = new Map([["GUIDANCE_FORM_ID", "existingEditorFormId"]]);
  const cache = new Map<string, string>();
  let nextId = 1;
  class TestItem {
    readonly id = nextId++;
    constructor(public title: string, public type: string, public required = false, public choices: string[] = []) {
      items.push(this);
    }
    getId() { return this.id; }
    getTitle() { return this.title; }
    getType() { return this.type; }
    isRequired() { return this.required; }
    setRequired(value: boolean) { this.required = value; }
    setTitle(value: string) { this.title = value; }
    setChoiceValues(value: string[]) { this.choices = value; }
    getChoices() { return this.choices.map(choice => ({ getValue: () => choice })); }
    asTextItem() { return this; }
    asMultipleChoiceItem() { return this; }
    createResponse(value: string) { return { title: this.title, value }; }
  }
  const name = new TestItem("Full Name / ಪೂರ್ಣ ಹೆಸರು", "TEXT", true);
  const mobile = new TestItem("WhatsApp Phone Number / ವಾಟ್ಸಾಪ್ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ", "TEXT", true);
  const email = new TestItem("Email Address / ಇಮೇಲ್ ವಿಳಾಸ", "TEXT", true);
  const legacy = new TestItem("Gender / ಲಿಂಗ", "TEXT");
  const form = {
    getPublishedUrl: () => published,
    isAcceptingResponses: () => true,
    collectsEmail: () => false,
    hasLimitOneResponsePerUser: () => false,
    isPublishingSummary: () => false,
    getDestinationType: () => {
      if (!linked) throw new Error("The form currently has no response destination");
      return "SPREADSHEET";
    },
    getItems: () => items.slice(),
    getItemById: (id: number) => items.find(item => item.id === id),
    addTextItem: () => new TestItem("", "TEXT"),
    addMultipleChoiceItem: () => new TestItem("", "MULTIPLE_CHOICE"),
    createResponse() {
      const answers: Record<string, string> = {};
      return {
        withItemResponse({title, value}: {title: string; value: string}) { answers[title] = value; },
        submit() {
          if (failSubmit) throw new Error("Simulated Forms failure");
          submissions.push(answers);
        },
      };
    },
  };
  const sandbox = {
    FormApp: {
      openById: (id: string) => {
        expect(id).toBe("existingEditorFormId");
        return form;
      },
      ItemType: { TEXT: "TEXT", MULTIPLE_CHOICE: "MULTIPLE_CHOICE" },
      DestinationType: { SPREADSHEET: "SPREADSHEET" },
    },
    PropertiesService: { getScriptProperties: () => ({
      getProperty: (key: string) => properties.get(key),
      setProperty: (key: string, value: string) => properties.set(key, value),
    }) },
    CacheService: { getScriptCache: () => ({
      get: (key: string) => cache.get(key),
      put: (key: string, value: string) => cache.set(key,value),
    }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, tryLock: () => true, releaseLock() {} }) },
    HtmlService: { createHtmlOutput: (html: string) => ({ html, setTitle() { return this; }, addMetaTag() { return this; } }) },
    console: { error() {}, warn() {} },
    Logger: { log() {} },
  };
  const script = runInNewContext(code + "\n({ prepareGuidanceForm, checkGuidanceForm, doPost, guidanceFields })", sandbox);
  return { items, submissions, name, mobile, email, legacy, script };
}

const valid = {
  name: "ಪರೀಕ್ಷಾ ಹೆಸರು",
  mobile: "+91 98765 43210",
  stage: "studying",
  goal: "job-skills",
  preferredLanguage: "kn",
  lang: "en",
  requestId,
};

test("guidance setup preserves contact questions and is safe to rerun against the same form", () => {
  const { items, name, mobile, email, legacy, script, submissions } = fakeGuidanceForm();
  script.prepareGuidanceForm();
  expect(items).toHaveLength(9);
  const ids = items.map(item => item.id);
  script.prepareGuidanceForm();
  script.checkGuidanceForm();
  expect(items.map(item => item.id)).toEqual(ids);
  expect(items.slice(0,4)).toEqual([name, mobile, email, legacy]);
  expect(email.required).toBe(false);
  expect(items.filter(item => item.required)).toHaveLength(5);
  expect(submissions).toHaveLength(0);
  for (const field of guidanceRegistration.fields) {
    const scriptField = script.guidanceFields[field.name];
    expect(scriptField.required).toBe(field.required);
    if ("choices" in field) {
      expect(Object.entries(scriptField.choices)).toEqual(field.choices.map(choice => [
        choice.value, `${choice.label.en} / ${choice.label.kn}`,
      ]));
    } else {
      expect(scriptField.limit).toBe(field.maxLength);
    }
  }
});

test("guidance setup blocks the wrong form and an unlinked form before changing their questions", () => {
  for (const settings of [{ published: responder + "-other" }, { linked: false }]) {
    const { items, email, script, submissions } = fakeGuidanceForm(settings);
    expect(() => script.prepareGuidanceForm()).toThrow();
    expect(items).toHaveLength(4);
    expect(email.required).toBe(true);
    expect(submissions).toHaveLength(0);
  }
});

test("the guidance handler accepts omitted email, saves approved choices and avoids a recent retry", () => {
  const { script, submissions } = fakeGuidanceForm();
  script.prepareGuidanceForm();
  const event = { parameter: valid, postData: {}, contentLength: 240 };
  const result = script.doPost(event).html;
  expect(result).toContain("Your guidance registration has been received");
  expect(result).not.toContain(valid.name);
  expect(script.doPost(event).html).toEqual(result);
  expect(submissions).toEqual([{
    "Full Name / ಪೂರ್ಣ ಹೆಸರು": valid.name,
    "WhatsApp Phone Number / ವಾಟ್ಸಾಪ್ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ": "919876543210",
    [script.guidanceFields.stage.title]: "Studying / ವ್ಯಾಸಂಗ ಮಾಡುತ್ತಿದ್ದೇನೆ",
    [script.guidanceFields.goal.title]: "Building job skills / ಉದ್ಯೋಗಕ್ಕೆ ಬೇಕಾದ ಕೌಶಲ್ಯಗಳನ್ನು ಬೆಳೆಸುವುದು",
    [script.guidanceFields.preferredLanguage.title]: "Kannada / ಕನ್ನಡ",
  }]);
});

test("the guidance handler validates required values and reports Forms failures without claiming success", () => {
  const { script, submissions } = fakeGuidanceForm({ failSubmit: true });
  script.prepareGuidanceForm();
  for (const parameter of [
    { ...valid, mobile: "" },
    { ...valid, goal: "unknown" },
    { ...valid, email: "invalid" },
    { ...valid, district: "=FORMULA()" },
  ]) {
    expect(script.doPost({ parameter, postData: {}, contentLength: 240 }).html).toContain("Check your name, mobile number");
  }
  const response = script.doPost({ parameter: valid, postData: {}, contentLength: 240 }).html;
  expect(response).toContain("couldn’t confirm your registration");
  expect(submissions).toHaveLength(0);
});
