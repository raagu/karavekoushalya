// Use this file in a separate Apps Script project for guidance registration.
const guidanceResponderUrl = "https://docs.google.com/forms/d/e/1FAIpQLScMHCEPxy_KMH3bPoVNGKsE6RYbfxFdiDqmg21-0QjoZXK4IA/viewform";
const guidanceResumeByteLimit = 2000000;
const guidanceResumeEncodedLimit = Math.ceil(guidanceResumeByteLimit * 4 / 3);
const guidanceResumeLinkPattern = "^https://drive\\.google\\.com/file/d/[A-Za-z0-9_-]+/view$";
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
  resumeLink: {
    title: "Résumé PDF link / ರೆಸ್ಯೂಮ್ PDF ಲಿಂಕ್",
    required: false,
    serverOnly: true,
  },
};

const guidanceResultCopy = {
  en: {
    title: "Guidance registration",
    back: "Return to guidance registration",
    start: "Register for guidance on the Karave Koushalya website.",
    invalid: "Check your name, mobile number and other required fields, then try again.",
    invalidResume: "Use your browser’s Back button to choose one PDF up to 2 MB or submit without it.",
    resumeError: "We couldn’t attach the résumé. Use your browser’s Back button to retry or submit without it.",
    saving: "Your registration may still be processing. Please wait before trying again.",
    error: "We couldn’t confirm your registration. Please return to the guidance page.",
    saved: "Thank you. Your guidance registration has been received.",
    savedWithResume: "Thank you. Your guidance registration and résumé have been received.",
  },
  kn: {
    title: "ಮಾರ್ಗದರ್ಶನಕ್ಕಾಗಿ ನೋಂದಣಿ",
    back: "ನೋಂದಣಿ ಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ",
    start: "ಕರವೇ ಕೌಶಲ್ಯದ ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ಮಾರ್ಗದರ್ಶನಕ್ಕಾಗಿ ನೋಂದಾಯಿಸಿ.",
    invalid: "ಹೆಸರು, ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು ಇತರ ಕಡ್ಡಾಯ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಸಲ್ಲಿಸಿ.",
    invalidResume: "ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಹಿಂದಕ್ಕೆ ಹೋಗಿ 2 MB ವರೆಗಿನ ಒಂದು PDF ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ಲಗತ್ತಿಲ್ಲದೆ ಸಲ್ಲಿಸಿ.",
    resumeError: "ರೆಸ್ಯೂಮ್ ಲಗತ್ತಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಹಿಂದಕ್ಕೆ ಹೋಗಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಲಗತ್ತಿಲ್ಲದೆ ಸಲ್ಲಿಸಿ.",
    saving: "ನಿಮ್ಮ ನೋಂದಣಿ ಇನ್ನೂ ದಾಖಲಾಗುತ್ತಿರಬಹುದು. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸುವ ಮೊದಲು ಸ್ವಲ್ಪ ಕಾಯಿರಿ.",
    error: "ನಿಮ್ಮ ನೋಂದಣಿಯನ್ನು ಖಚಿತಪಡಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ನೋಂದಣಿ ಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ.",
    saved: "ಧನ್ಯವಾದಗಳು. ನಿಮ್ಮ ಮಾರ್ಗದರ್ಶನದ ನೋಂದಣಿಯನ್ನು ಸ್ವೀಕರಿಸಲಾಗಿದೆ.",
    savedWithResume: "ಧನ್ಯವಾದಗಳು. ನಿಮ್ಮ ಮಾರ್ಗದರ್ಶನದ ನೋಂದಣಿ ಮತ್ತು ರೆಸ್ಯೂಮ್ ಸ್ವೀಕರಿಸಲಾಗಿದೆ.",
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
    guidanceResumeFolder_();
    const items = findGuidanceItems_(form, true);
    const itemIds = {};
    for (const [key, field] of Object.entries(guidanceFields)) {
      const item = items[key] ?? (field.choices ? form.addMultipleChoiceItem() : form.addTextItem());
      if (!items[key]) {
        item.setTitle(field.title);
        if (field.choices) item.setChoiceValues(Object.values(field.choices));
      }
      if (field.serverOnly) {
        item.setHelpText("The website fills this field when an applicant attaches a PDF.");
        item.setValidation(FormApp.createTextValidation().requireTextMatchesPattern(guidanceResumeLinkPattern).build());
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
  guidanceResumeFolder_();
  Logger.log("The guidance form, linked Sheet and restricted résumé folder are ready.");
}

// Run from the editor to test Drive writes and Forms linking without submitting a registration.
function checkGuidanceResumeUpload() {
  checkGuidanceForm();
  const form = openGuidanceForm_();
  const item = asGuidanceItem_(form.getItemById(guidanceItemIds_().resumeLink), guidanceFields.resumeLink);
  const filename = "guidance-upload-check-" + Utilities.getUuid() + ".pdf";
  const bytes = Utilities.base64DecodeWebSafe("JVBERi0xLjQKJSVFT0YK"); // %PDF-1.4 followed by %%EOF
  const file = createGuidanceResumeFile_(bytes, filename);
  try {
    addGuidanceResumeLink_(form.createResponse(), item, file);
  } finally {
    file.setTrashed(true);
  }
  Logger.log("The résumé upload check passed. The temporary PDF was moved to Trash and no registration was submitted.");
}

function guidanceResumeFolder_() {
  const id = PropertiesService.getScriptProperties().getProperty("GUIDANCE_RESUME_FOLDER_ID")?.trim();
  if (!id || !/^[A-Za-z0-9_-]+$/.test(id)) {
    throw new Error("Set GUIDANCE_RESUME_FOLDER_ID to the ID of the restricted Drive folder.");
  }
  const folder = DriveApp.getFolderById(id);
  if (folder.isTrashed() || folder.getSharingAccess() !== DriveApp.Access.PRIVATE) {
    throw new Error("Choose an active Drive folder with General access set to Restricted.");
  }
  return folder;
}

function createGuidanceResumeFile_(bytes, filename) {
  const folder = guidanceResumeFolder_();
  const blob = Utilities.newBlob(bytes, "application/pdf", filename);
  return folder.createFile(blob);
}

function addGuidanceResumeLink_(response, item, file) {
  if (file.getSharingAccess() !== DriveApp.Access.PRIVATE) {
    throw new Error("The résumé file must have restricted access.");
  }
  const link = "https://drive.google.com/file/d/" + file.getId() + "/view";
  response.withItemResponse(item.createResponse(link));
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
  const bodyLimit = 8192 + (parameters?.resumePdf ? guidanceResumeEncodedLimit : 0);
  if (!event?.postData || !parameters || event.contentLength > bodyLimit) return null;
  const values = {};
  for (const [key, field] of Object.entries(guidanceFields)) {
    if (field.serverOnly) continue;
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

function decodeGuidanceResume_(encoded) {
  if (encoded.length > guidanceResumeEncodedLimit || encoded.length % 4 === 1 ||
      !/^[A-Za-z0-9_-]+$/.test(encoded)) return null;
  try {
    const padding = "=".repeat((4 - encoded.length % 4) % 4);
    const bytes = Utilities.base64DecodeWebSafe(encoded + padding);
    if (bytes.length > guidanceResumeByteLimit ||
        String.fromCharCode(...bytes.slice(0, 5)) !== "%PDF-") return null;
    const tail = String.fromCharCode(...bytes.slice(-1024)).replace(/[\x00\t\n\f\r ]+$/, "");
    return tail.endsWith("%%EOF") ? bytes : null;
  } catch {
    return null;
  }
}

function doPost(event) {
  const lang = guidanceLanguage_(event?.parameter?.lang);
  const encodedResume = event?.parameter?.resumePdf ?? "";
  const values = validateGuidance_(event);
  const requestId = event?.parameter?.requestId ?? "";
  if (!values || (requestId && !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId))) {
    return guidanceResult_(lang, "invalid");
  }
  const resume = encodedResume ? decodeGuidanceResume_(encodedResume) : null;
  if (encodedResume && (!resume || !requestId)) {
    return guidanceResult_(lang, "invalidResume");
  }
  let cache;
  let reserved = false;
  let attachment;
  let submissionStarted = false;
  let failureState = "error";
  let operation = "reserving the request";
  const successState = resume ? "savedWithResume" : "saved";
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
        reserved = true;
      } finally {
        lock.releaseLock();
      }
    }
    operation = "preparing the Form response";
    const form = openGuidanceForm_();
    const itemIds = guidanceItemIds_();
    const response = form.createResponse();
    for (const [field, value] of Object.entries(values)) {
      const item = asGuidanceItem_(form.getItemById(itemIds[field]), guidanceFields[field]);
      response.withItemResponse(item.createResponse(value));
    }
    if (resume) {
      failureState = "resumeError";
      operation = "looking up the résumé link question";
      const item = asGuidanceItem_(form.getItemById(itemIds.resumeLink), guidanceFields.resumeLink);
      operation = "creating the PDF in the restricted Drive folder";
      attachment = createGuidanceResumeFile_(resume, "guidance-" + requestId + ".pdf");
      operation = "checking PDF access and linking it to the Form response";
      addGuidanceResumeLink_(response, item, attachment);
      failureState = "error";
    }
    operation = "submitting the Form response";
    submissionStarted = true;
    response.submit();
  } catch {
    if (!submissionStarted) {
      try {
        // This file has no Form response pointing to it yet.
        attachment?.setTrashed(true);
        if (reserved) cache.remove(key);
      } catch {
        console.warn("Guidance upload cleanup could not be completed.");
      }
    }
    // Preserve the private file if Forms may have accepted the response before failing.
    console.error("Guidance registration could not be confirmed while " + operation + ".");
    return guidanceResult_(lang, failureState);
  }
  if (cache) {
    try {
      cache.put(key, successState, 600);
    } catch {
      console.warn("Guidance registration saved. Retry protection could not be refreshed.");
    }
  }
  return guidanceResult_(lang, successState);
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
