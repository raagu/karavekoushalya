// Use this file in a separate Apps Script project for guidance registration.
const guidanceResponderUrl = "https://docs.google.com/forms/d/e/1FAIpQLScMHCEPxy_KMH3bPoVNGKsE6RYbfxFdiDqmg21-0QjoZXK4IA/viewform";
const guidanceFields = {
  name: { title: "Full Name / ಪೂರ್ಣ ಹೆಸರು", existing: true, required: true, limit: 120 },
  mobile: { title: "WhatsApp Phone Number / ವಾಟ್ಸಾಪ್ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ", existing: true, required: true, limit: 32 },
  email: { title: "Email Address / ಇಮೇಲ್ ವಿಳಾಸ", existing: true, required: false, limit: 254 },
  stage: {
    title: "What are you doing currently? / ನೀವು ಪ್ರಸ್ತುತ ಏನು ಮಾಡುತ್ತಿದ್ದೀರಿ?",
    required: true,
    choices: {
      studying: "Studying / ವ್ಯಾಸಂಗ ಮಾಡುತ್ತಿದ್ದೇನೆ",
      "first-job": "Seeking my first job / ಮೊದಲ ಉದ್ಯೋಗವನ್ನು ಹುಡುಕುತ್ತಿದ್ದೇನೆ",
      working: "Working / ಕೆಲಸ ಮಾಡುತ್ತಿದ್ದೇನೆ",
      returning: "Previously worked and seeking work / ಈ ಹಿಂದೆ ಕೆಲಸ ಮಾಡಿದ್ದೇನೆ, ಈಗ ಕೆಲಸ ಹುಡುಕುತ್ತಿದ್ದೇನೆ",
      other: "Other / ಇತರೆ",
    },
  },
  goal: {
    title: "What would you like help with first? / ಮೊದಲು ನಿಮಗೆ ಯಾವ ರೀತಿಯ ಸಹಾಯ ಬೇಕು?",
    required: true,
    choices: {
      "career-path": "Choosing a career path / ವೃತ್ತಿ ಮಾರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡುವುದು",
      "internship-job": "Finding an internship or job / ಇಂಟರ್ನ್‌ಶಿಪ್ ಅಥವಾ ಉದ್ಯೋಗ ಹುಡುಕುವುದು",
      "resume-interview": "Résumé and interview preparation / ರೆಸ್ಯೂಮ್ ಮತ್ತು ಸಂದರ್ಶನಕ್ಕೆ ಸಿದ್ಧತೆ",
      "job-skills": "Building job skills / ಉದ್ಯೋಗಕ್ಕೆ ಬೇಕಾದ ಕೌಶಲ್ಯಗಳನ್ನು ಬೆಳೆಸುವುದು",
      "career-change": "Changing careers / ವೃತ್ತಿ ಬದಲಾವಣೆ",
      unsure: "Unsure / ಇನ್ನೂ ನಿರ್ಧರಿಸಿಲ್ಲ",
    },
  },
  preferredLanguage: {
    title: "Preferred language for guidance / ಮಾರ್ಗದರ್ಶನಕ್ಕೆ ಆದ್ಯತೆಯ ಭಾಷೆ",
    required: true,
    choices: {
      kn: "Kannada / ಕನ್ನಡ",
      en: "English / ಇಂಗ್ಲಿಷ್",
      either: "Either / ಯಾವುದಾದರೂ ಒಂದು",
    },
  },
  qualification: { title: "Current course or highest qualification / ಪ್ರಸ್ತುತ ಕೋರ್ಸ್ ಅಥವಾ ಉನ್ನತ ವಿದ್ಯಾರ್ಹತೆ", required: false, limit: 160 },
  district: { title: "District where you live / ನೀವು ವಾಸಿಸುವ ಜಿಲ್ಲೆ", required: false, limit: 100 },
};

const guidanceResultCopy = {
  en: {
    title: "Guidance registration",
    back: "Return to guidance registration",
    start: "Register for guidance on the Karave Koushalya website.",
    invalid: "Check your name, mobile number and other required fields, then try again.",
    saving: "Your registration may still be processing. Please wait before trying again.",
    error: "We couldn’t confirm your registration. Please return to the guidance page.",
    saved: "Thank you. Your guidance registration has been received.",
  },
  kn: {
    title: "ಮಾರ್ಗದರ್ಶನಕ್ಕಾಗಿ ನೋಂದಣಿ",
    back: "ನೋಂದಣಿ ಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ",
    start: "ಕರವೇ ಕೌಶಲ್ಯದ ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ಮಾರ್ಗದರ್ಶನಕ್ಕಾಗಿ ನೋಂದಾಯಿಸಿ.",
    invalid: "ಹೆಸರು, ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು ಇತರ ಕಡ್ಡಾಯ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಸಲ್ಲಿಸಿ.",
    saving: "ನಿಮ್ಮ ನೋಂದಣಿ ಇನ್ನೂ ದಾಖಲಾಗುತ್ತಿರಬಹುದು. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸುವ ಮೊದಲು ಸ್ವಲ್ಪ ಕಾಯಿರಿ.",
    error: "ನಿಮ್ಮ ನೋಂದಣಿಯನ್ನು ಖಚಿತಪಡಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ನೋಂದಣಿ ಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ.",
    saved: "ಧನ್ಯವಾದಗಳು. ನಿಮ್ಮ ಮಾರ್ಗದರ್ಶನದ ನೋಂದಣಿಯನ್ನು ಸ್ವೀಕರಿಸಲಾಗಿದೆ.",
  },
};

function doGet(event) {
  return guidanceResult_(guidanceLanguage_(event?.parameter?.lang), "start");
}

// Run from the editor. Reuses historical contact questions and adds missing ones.
function prepareGuidanceForm() {
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const form = openGuidanceForm_();
    const items = findGuidanceItems_(form, true);
    const itemIds = {};
    for (const [key, field] of Object.entries(guidanceFields)) {
      const item = items[key] ?? (field.choices ? form.addMultipleChoiceItem() : form.addTextItem());
      if (!items[key]) {
        item.setTitle(field.title);
        if (field.choices) item.setChoiceValues(Object.values(field.choices));
      }
      item.setRequired(field.required);
      itemIds[key] = item.getId();
    }
    PropertiesService.getScriptProperties().setProperty("GUIDANCE_ITEM_IDS", JSON.stringify(itemIds));
    checkGuidanceForm();
  } finally {
    lock.releaseLock();
  }
}

function checkGuidanceForm() {
  const form = openGuidanceForm_();
  const items = findGuidanceItems_(form, false);
  const itemIds = guidanceItemIds_();
  for (const [key, item] of Object.entries(items)) {
    if (item.getId() !== itemIds[key] || item.isRequired() !== guidanceFields[key].required) {
      throw new Error("Run prepareGuidanceForm to refresh the guidance field mapping and required settings.");
    }
  }
  Logger.log("The existing guidance form is ready. Its response sheet is linked.");
}

function openGuidanceForm_() {
  const id = PropertiesService.getScriptProperties().getProperty("GUIDANCE_FORM_ID")?.trim();
  if (!id || !/^[A-Za-z0-9_-]+$/.test(id)) {
    throw new Error("Set GUIDANCE_FORM_ID to the ID from the existing guidance form’s editor URL.");
  }
  const form = FormApp.openById(id);
  if (form.getPublishedUrl().split(/[?#]/)[0].replace(/\/$/, "") !== guidanceResponderUrl) {
    throw new Error("GUIDANCE_FORM_ID must point to the current guidance form linked from the website.");
  }
  if (!form.isAcceptingResponses() || form.collectsEmail() || form.hasLimitOneResponsePerUser() || form.isPublishingSummary()) {
    throw new Error("Keep the form accepting responses. Turn off automatic email collection, Limit to 1 response, and View results summary.");
  }
  let destinationType;
  try {
    destinationType = form.getDestinationType();
  } catch {
    throw new Error("Open the existing guidance form and link its response spreadsheet from the Responses tab.");
  }
  if (destinationType !== FormApp.DestinationType.SPREADSHEET) {
    throw new Error("Link a response spreadsheet in the guidance form.");
  }
  return form;
}

function findGuidanceItems_(form, preparing) {
  const available = form.getItems();
  const mapped = {};
  for (const [key, field] of Object.entries(guidanceFields)) {
    const matches = available.filter(item => item.getTitle().normalize("NFC").trim() === field.title);
    if (matches.length > 1 || (!matches.length && (field.existing || !preparing))) {
      throw new Error("Check that the form has a single question titled " + field.title + ".");
    }
    if (!matches.length) continue;
    const item = asGuidanceItem_(matches[0], field);
    if (field.choices &&
        JSON.stringify(item.getChoices().map(choice => choice.getValue())) !== JSON.stringify(Object.values(field.choices))) {
      throw new Error("Check the choices for " + field.title + ".");
    }
    mapped[key] = item;
  }
  const ids = new Set(Object.values(mapped).map(item => item.getId()));
  const requiredMethods = {
    TEXT: "asTextItem", PARAGRAPH_TEXT: "asParagraphTextItem", MULTIPLE_CHOICE: "asMultipleChoiceItem",
    CHECKBOX: "asCheckboxItem", LIST: "asListItem", SCALE: "asScaleItem", GRID: "asGridItem",
    CHECKBOX_GRID: "asCheckboxGridItem", DATE: "asDateItem", DATETIME: "asDateTimeItem",
    TIME: "asTimeItem", DURATION: "asDurationItem", RATING: "asRatingItem",
  };
  const otherRequired = available.find(item => {
    const method = requiredMethods[String(item.getType())];
    return !ids.has(item.getId()) && method && item[method]().isRequired();
  });
  if (otherRequired) throw new Error("Make the earlier question optional before setup: " + otherRequired.getTitle());
  return mapped;
}

function asGuidanceItem_(item, field) {
  const expected = field.choices ? FormApp.ItemType.MULTIPLE_CHOICE : FormApp.ItemType.TEXT;
  if (!item || item.getType() !== expected) throw new Error("Check the question type for " + field.title + ".");
  return field.choices ? item.asMultipleChoiceItem() : item.asTextItem();
}

function guidanceItemIds_() {
  const stored = PropertiesService.getScriptProperties().getProperty("GUIDANCE_ITEM_IDS");
  if (!stored) throw new Error("Run prepareGuidanceForm in the Apps Script editor.");
  return JSON.parse(stored);
}

function validateGuidance_(event) {
  const parameters = event?.parameter;
  if (!event?.postData || !parameters || event.contentLength > 8192) return null;
  const values = {};
  for (const [key, field] of Object.entries(guidanceFields)) {
    const value = (parameters[key] ?? "").normalize("NFC").trim();
    if (!value && !field.required) continue;
    if (field.choices) {
      if (!Object.prototype.hasOwnProperty.call(field.choices, value)) return null;
      values[key] = field.choices[value];
    } else {
      if (!value || value.length > field.limit || /[\p{Cc}<>\u202a-\u202e\u2066-\u2069]/u.test(value)) return null;
      if (key !== "mobile" && /^[=+\-@]/.test(value)) return null;
      values[key] = value;
    }
  }
  if (!/\p{L}/u.test(values.name)) return null;
  if (!/^\+?[\d ()-]+$/.test(values.mobile)) return null;
  const digits = values.mobile.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) return null;
  // Keep the mobile number as digits in the response Sheet.
  values.mobile = digits;
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) return null;
  return values;
}

function doPost(event) {
  const lang = guidanceLanguage_(event?.parameter?.lang);
  const values = validateGuidance_(event);
  const requestId = event?.parameter?.requestId ?? "";
  if (!values || (requestId && !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId))) {
    return guidanceResult_(lang, "invalid");
  }
  let cache;
  const key = "guidance:" + requestId;
  try {
    if (requestId) {
      cache = CacheService.getScriptCache();
      const lock = LockService.getScriptLock();
      if (!lock.tryLock(1500)) return guidanceResult_(lang, "saving");
      try {
        const current = cache.get(key);
        if (current) return guidanceResult_(lang, current);
        cache.put(key, "saving", 360);
      } finally {
        lock.releaseLock();
      }
    }
    const form = openGuidanceForm_();
    const itemIds = guidanceItemIds_();
    const response = form.createResponse();
    for (const [field, value] of Object.entries(values)) {
      const item = asGuidanceItem_(form.getItemById(itemIds[field]), guidanceFields[field]);
      response.withItemResponse(item.createResponse(value));
    }
    response.submit();
  } catch {
    console.error("Guidance registration could not be confirmed. Run checkGuidanceForm to verify the mapping.");
    return guidanceResult_(lang, "error");
  }
  if (cache) {
    try {
      cache.put(key, "saved", 600);
    } catch {
      console.warn("Guidance registration saved. Retry protection could not be refreshed.");
    }
  }
  return guidanceResult_(lang, "saved");
}

function guidanceLanguage_(value) {
  return value === "en" ? "en" : "kn";
}

function guidanceResult_(lang, state) {
  const text = guidanceResultCopy[lang];
  return HtmlService.createHtmlOutput(
    `<!doctype html><html lang="${lang}"><head><base target="_top">
    <style>
      body { margin: 0; padding: 28px 18px; background: #f8fafc; color: #0a132c; font: 16px/1.65 system-ui, sans-serif; }
      main { max-width: 36rem; margin: 5vh auto; padding: 24px; border: 1px solid #d4deec; border-radius: 12px; background: white; }
      h1 { font-size: 1.6rem; margin: 0 0 10px; }
      a { color: #1e3a8a; font-weight: 650; }
    </style></head><body><main><h1>${text.title}</h1><p>${text[state]}</p>
    <a href="https://karavekoushalya.com/${lang}/guidance-registration/">${text.back}</a>
    </main></body></html>`
  ).setTitle(text.title).addMetaTag("viewport", "width=device-width, initial-scale=1");
}
