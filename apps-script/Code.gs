const nameLimit = 120;
const campaignSite = "https://karavekoushalya.com";
const nameQuestionTitles = ["ನಿಮ್ಮ ಹೆಸರು", "Name"];

const resultCopy = {
  en: {
    title: "Agraha campaign",
    back: "Back to the campaign",
    start: "Record your support on the campaign page.",
    invalid: "Enter your name on the campaign page and submit it again.",
    busy: "Your submission may still be processing. Please wait before trying again.",
    error: "We couldn’t confirm that your support was recorded.",
    saved: "Thank you. Your support has been recorded.",
  },
  kn: {
    title: "ಆಗ್ರಹ ಅಭಿಯಾನ",
    back: "ಅಭಿಯಾನದ ಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ",
    start: "ಅಭಿಯಾನದ ಪುಟದಲ್ಲಿ ನಿಮ್ಮ ಬೆಂಬಲವನ್ನು ದಾಖಲಿಸಿ.",
    invalid: "ಅಭಿಯಾನದ ಪುಟದಲ್ಲಿ ನಿಮ್ಮ ಹೆಸರನ್ನು ನಮೂದಿಸಿ, ಮತ್ತೆ ಸಲ್ಲಿಸಿ.",
    busy: "ನಿಮ್ಮ ಬೆಂಬಲ ಇನ್ನೂ ದಾಖಲಾಗುತ್ತಿರಬಹುದು. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸುವ ಮೊದಲು ಸ್ವಲ್ಪ ಕಾಯಿರಿ.",
    error: "ನಿಮ್ಮ ಬೆಂಬಲ ದಾಖಲಾಗಿದೆಯೇ ಎಂದು ಖಚಿತಪಡಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    saved: "ಧನ್ಯವಾದಗಳು. ನಿಮ್ಮ ಬೆಂಬಲವನ್ನು ದಾಖಲಿಸಲಾಗಿದೆ.",
  },
};

function doGet(event) {
  return supportResult_(supportLanguage_(event?.parameter?.lang), "start");
}

function checkCampaignForm() {
  getCampaignForm_();
  console.log("The Agraha form is ready to accept name-only responses.");
}

function doPost(event) {
  const fields = event?.parameter ?? {};
  const lang = supportLanguage_(fields.lang);
  const name = fields.name?.normalize("NFC").trim() ?? "";
  const requestId = fields.requestId ?? "";
  const validRequestId =
    !requestId ||
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId);
  if (
    !event?.postData ||
    event.contentLength > 4096 ||
    name.length > nameLimit ||
    !/\p{L}/u.test(name) ||
    /^[=+\-@]|[\p{Cc}<>\u202a-\u202e\u2066-\u2069]/u.test(name) ||
    !validRequestId
  ) {
    return supportResult_(lang, "invalid");
  }

  let cache;
  const key = "support:" + requestId;
  try {
    if (requestId) {
      cache = CacheService.getScriptCache();
      const lock = LockService.getScriptLock();
      if (!lock.tryLock(1500)) return supportResult_(lang, "busy");
      try {
        const state = cache.get(key);
        if (state) return supportResult_(lang, state);
        // Reserve this attempt while saving. The lock is released before the Forms call.
        cache.put(key, "busy", 360);
      } finally {
        lock.releaseLock();
      }
    }
    saveSupport_(name);
  } catch (error) {
    // Keep personal details and Google account configuration out of the logs.
    console.error("Agraha support save failed. Check the form ID, access and form settings.");
    return supportResult_(lang, "error");
  }

  if (cache) {
    try {
      cache.put(key, "saved", 600);
    } catch (error) {
      console.warn("Agraha support was saved. Retry protection could not be refreshed.");
    }
  }
  return supportResult_(lang, "saved");
}

function getCampaignForm_() {
  const formId = PropertiesService.getScriptProperties().getProperty("AGRAHA_FORM_ID");
  if (!formId || !/^[A-Za-z0-9_-]+$/.test(formId)) throw new Error("Invalid form ID");

  const form = FormApp.openById(formId);
  const items = form.getItems();
  if (
    !form.isAcceptingResponses() ||
    form.collectsEmail() ||
    form.hasLimitOneResponsePerUser() ||
    form.isPublishingSummary() ||
    items.length !== 1 ||
    items[0].getType() !== FormApp.ItemType.TEXT
  ) {
    throw new Error("The campaign form needs one name field and private responses");
  }
  const nameItem = items[0].asTextItem();
  if (!nameItem.isRequired() || !nameQuestionTitles.includes(nameItem.getTitle())) {
    throw new Error("The name field is missing or optional");
  }
  return { form, nameItem };
}

function saveSupport_(name) {
  const { form, nameItem } = getCampaignForm_();
  form.createResponse().withItemResponse(nameItem.createResponse(name)).submit();
}

function supportLanguage_(value) {
  return value === "en" ? "en" : "kn";
}

function supportResult_(lang, status) {
  const text = resultCopy[lang];
  // The page uses only fixed copy and links. It never includes the submitted name.
  return HtmlService.createHtmlOutput(
    `<!doctype html>
    <html lang="${lang}">
    <head><base target="_top">
    <style>
      body { margin: 0; padding: 32px 20px; background: #f1f5f9; color: #0a132c; font: 16px/1.65 system-ui, sans-serif; }
      main { max-width: 36rem; margin: 5vh auto; padding: 28px; border: 1px solid #d4deec; border-radius: 12px; background: white; }
      h1 { margin: 0 0 12px; font-size: 1.65rem; }
      a { color: #1e3a8a; font-weight: 650; }
    </style></head>
    <body><main><h1>${text.title}</h1><p>${text[status]}</p>
    <a href="${campaignSite}/${lang}/december-12/">${text.back}</a>
    </main></body></html>`
  ).setTitle(text.title).addMetaTag("viewport", "width=device-width, initial-scale=1");
}
