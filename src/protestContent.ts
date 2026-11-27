import { copy, type Lang } from "./siteContent";

// Set only to the dedicated, published protest-support responder URL.
// Existing guidance and mentor forms must never receive campaign responses.
export const protestSupportFormUrl =
  "https://docs.google.com/forms/d/e/1FAIpQLScwsLpe-eEjp-2NpCjiiLXjRPB2chei4xitJUVnRvMDUl27xw/viewform";

export function supportFormLinks(responderUrl: string, lang: Lang) {
  if (!responderUrl) return null;
  const url = new URL(responderUrl);
  if (
    url.protocol !== "https:" ||
    url.hostname !== "docs.google.com" ||
    url.port ||
    url.username ||
    url.password ||
    !/^\/forms\/d\/(?:e\/)?[A-Za-z0-9_-]+\/viewform\/?$/.test(url.pathname)
  )
    throw new Error(
      "Support form must use a published Google Forms viewform URL",
    );
  url.search = "";
  url.hash = "";
  url.searchParams.set("hl", lang);
  const responder = url.href;
  url.searchParams.set("embedded", "true");
  return { responder, embed: url.href };
}

export const protest = {
  navigation: copy("Agraha campaign", "ಆಗ್ರಹ ಅಭಿಯಾನ"),
  eyebrow: copy("KARNATAKA RAKSHANA VEDIKE", "ಕರ್ನಾಟಕ ರಕ್ಷಣಾ ವೇದಿಕೆ"),
  title: copy("Agraha campaign Decision Day", "ಆಗ್ರಹ ಅಭಿಯಾನದ ನಿರ್ಣಯ ದಿನ"),
  supportStatement: copy(
    "We extend our support to the campaign led by KaRaVe (Karnataka Rakshana Vedike) and the 'KaRaVe Maha Sangrama' movement, organized to demand the implementation of the 'Kannadigas' Employment Representation Act' on December 12th",
    "ಕರವೇ ಆಗ್ರಹ ಅಭಿಯಾನ ಹಾಗು ಡಿಸೆಂಬರ್ 12 ರ ‘ಕನ್ನಡಿಗರ ಉದ್ಯೋಗ ಪ್ರಾತಿನಿದ್ಯ ಕಾಯ್ದೆ’ ಜಾರಿಗಾಗಿ ಹಮ್ಮಿಕೊಂಡಿರುವ “ಕರವೇ ಮಹಾಸಂಗ್ರಾಮ” ಹೋರಾಟಕ್ಕೆ ನಮ್ಮ ಬೆಂಬಲವಿದೆ.",
  ),
  action: copy("Show my support", "ನನ್ನ ಬೆಂಬಲ ದಾಖಲಿಸಿ"),
  supportNote: copy(
    "Please record your support online.",
    "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಬೆಂಬಲವನ್ನು ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ದಾಖಲಿಸಿ.",
  ),
  date: copy("December 12", "ಡಿಸೆಂಬರ್ 12"),
  purpose: copy(
    "Karnataka Rakshana Vedike is urging the state government to revive and pass the proposed law reserving private-sector jobs for Kannadigas, including in IT and biotechnology. The campaign also calls for transparency in hiring and training opportunities.",
    "ಐಟಿ ಮತ್ತು ಜೈವಿಕ ತಂತ್ರಜ್ಞಾನ ಸೇರಿದಂತೆ ಖಾಸಗಿ ವಲಯದಲ್ಲಿ ಕನ್ನಡಿಗರಿಗೆ ಉದ್ಯೋಗ ಮೀಸಲಾತಿ ಕಲ್ಪಿಸುವ ಪ್ರಸ್ತಾವಿತ ಮಸೂದೆಯನ್ನು ಮತ್ತೆ ಕೈಗೆತ್ತಿಕೊಂಡು ಅಂಗೀಕರಿಸುವಂತೆ ಕರ್ನಾಟಕ ರಕ್ಷಣಾ ವೇದಿಕೆ ರಾಜ್ಯ ಸರ್ಕಾರವನ್ನು ಒತ್ತಾಯಿಸುತ್ತದೆ. ನೇಮಕಾತಿ ಮತ್ತು ತರಬೇತಿ ಅವಕಾಶಗಳಲ್ಲಿ ಪಾರದರ್ಶಕತೆಯನ್ನೂ ಅಭಿಯಾನ ಒತ್ತಾಯಿಸುತ್ತದೆ.",
  ),
  routeLabel: copy("March route", "ಮೆರವಣಿಗೆಯ ಮಾರ್ಗ"),
  route: copy(
    "The announced march is from National College Grounds towards Vidhana Soudha, followed by a sit-in at Freedom Park. Follow organiser announcements for participation arrangements.",
    "ಘೋಷಿತ ಮೆರವಣಿಗೆಯು ನ್ಯಾಷನಲ್ ಕಾಲೇಜು ಮೈದಾನದಿಂದ ವಿಧಾನಸೌಧದ ಕಡೆಗೆ ನಡೆಯಲಿದ್ದು, ನಂತರ ಸ್ವಾತಂತ್ರ್ಯ ಉದ್ಯಾನದಲ್ಲಿ ಧರಣಿ ನಡೆಸುವ ಯೋಜನೆಯಿದೆ. ಭಾಗವಹಿಸುವ ವಿವರಗಳಿಗೆ ಆಯೋಜಕರ ಪ್ರಕಟಣೆಗಳನ್ನು ಗಮನಿಸಿ.",
  ),
  supportTitle: copy("Record your support.", "ನಿಮ್ಮ ಬೆಂಬಲ ದಾಖಲಿಸಿ."),
  supportIntroduction: copy(
    "Enter your name, city and phone number in the Google Form below, read the consent statement and submit. Google Forms will confirm when your response has been recorded.",
    "ಕೆಳಗಿನ Google Form ನಲ್ಲಿ ನಿಮ್ಮ ಹೆಸರು, ನಗರ ಮತ್ತು ದೂರವಾಣಿ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ. ಒಪ್ಪಿಗೆ ಹೇಳಿಕೆಯನ್ನು ಓದಿ ಸಲ್ಲಿಸಿ. ನಿಮ್ಮ ಪ್ರತಿಕ್ರಿಯೆ ದಾಖಲಾದಾಗ Google Forms ದೃಢೀಕರಣ ತೋರಿಸುತ್ತದೆ.",
  ),
  privacy: copy(
    "Personal details are kept private. Public or government reports will use aggregated information; sharing identifying details would require separate permission.",
    "ವೈಯಕ್ತಿಕ ವಿವರಗಳನ್ನು ಖಾಸಗಿಯಾಗಿ ಇಡಲಾಗುತ್ತದೆ. ಸಾರ್ವಜನಿಕ ಅಥವಾ ಸರ್ಕಾರಿ ವರದಿಗಳಲ್ಲಿ ಒಟ್ಟು ಮಾಹಿತಿಯನ್ನು ಬಳಸಲಾಗುತ್ತದೆ; ಗುರುತಿಸಬಹುದಾದ ವೈಯಕ್ತಿಕ ವಿವರಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಲು ಪ್ರತ್ಯೇಕ ಒಪ್ಪಿಗೆ ಅಗತ್ಯ.",
  ),
  submissionNote: copy(
    "Submissions are self-declared and may be reviewed for duplicates. Phone numbers are not OTP-verified. Recording support does not register you to attend the march.",
    "ಇವು ಸ್ವಯಂ ಘೋಷಿತ ಬೆಂಬಲದ ಪ್ರತಿಕ್ರಿಯೆಗಳು; ನಕಲಿ ಅಥವಾ ಮರುಸಲ್ಲಿಕೆಗಳ ಪರಿಶೀಲನೆ ನಡೆಯಬಹುದು. ದೂರವಾಣಿ ಸಂಖ್ಯೆಗೆ OTP ಪರಿಶೀಲನೆ ಇರುವುದಿಲ್ಲ. ಬೆಂಬಲ ದಾಖಲಿಸುವುದು ಮೆರವಣಿಗೆಯಲ್ಲಿ ಭಾಗವಹಿಸಲು ನೋಂದಣಿಯಲ್ಲ.",
  ),
  fallback: copy(
    "Open form in a new tab",
    "ಫಾರ್ಮ್ ಅನ್ನು ಹೊಸ ಟ್ಯಾಬ್‌ನಲ್ಲಿ ತೆರೆಯಿರಿ",
  ),
  fallbackHelp: copy(
    "If the embedded form is blank or difficult to use on your phone, open it in a new tab.",
    "ಕೆಳಗಿನ ಫಾರ್ಮ್ ಕಾಣಿಸದಿದ್ದರೆ ಅಥವಾ ಮೊಬೈಲ್‌ನಲ್ಲಿ ಬಳಸಲು ಕಷ್ಟವಾದರೆ, ಅದನ್ನು ಹೊಸ ಟ್ಯಾಬ್‌ನಲ್ಲಿ ತೆರೆಯಿರಿ.",
  ),
  formTitle: copy(
    "December 12 campaign support form",
    "ಡಿಸೆಂಬರ್ 12ರ ಹೋರಾಟದ ಬೆಂಬಲ ದಾಖಲಿಸುವ ಫಾರ್ಮ್",
  ),
  pending: copy(
    "The support form is being prepared. No support responses are being collected on this page yet.",
    "ಬೆಂಬಲ ದಾಖಲಿಸುವ ಫಾರ್ಮ್ ಸಿದ್ಧವಾಗುತ್ತಿದೆ. ಈ ಪುಟದಲ್ಲಿ ಇನ್ನೂ ಬೆಂಬಲದ ಪ್ರತಿಕ್ರಿಯೆಗಳನ್ನು ಸಂಗ್ರಹಿಸಲಾಗುತ್ತಿಲ್ಲ.",
  ),
};
