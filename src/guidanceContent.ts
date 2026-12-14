import { copy, type Localized } from "./siteContent";

type GuidanceChoice = { value: string; label: Localized };
type GuidanceField = {
  name: string;
  label: Localized;
  required: boolean;
} & (
  | { choices: readonly GuidanceChoice[] }
  | { type: "text" | "tel" | "email"; maxLength: number; autoComplete?: string }
);

export const guidanceContactFields = [
  { name: "name", label: copy("Full name", "ಪೂರ್ಣ ಹೆಸರು"), required: true, type: "text", maxLength: 120, autoComplete: "name" },
  { name: "mobile", label: copy("Mobile number (WhatsApp preferred)", "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ (ವಾಟ್ಸಾಪ್ ಇದ್ದರೆ ಉತ್ತಮ)"), required: true, type: "tel", maxLength: 32, autoComplete: "tel" },
  { name: "email", label: copy("Email address", "ಇಮೇಲ್ ವಿಳಾಸ"), required: false, type: "email", maxLength: 254, autoComplete: "email" },
] as const satisfies readonly GuidanceField[];

export const guidanceNeedsFields = [
  {
    name: "stage",
    label: copy("What are you doing currently?", "ನೀವು ಪ್ರಸ್ತುತ ಏನು ಮಾಡುತ್ತಿದ್ದೀರಿ?"),
    required: true,
    choices: [
      { value: "studying", label: copy("Studying", "ವ್ಯಾಸಂಗ ಮಾಡುತ್ತಿದ್ದೇನೆ") },
      { value: "first-job", label: copy("Seeking my first job", "ಮೊದಲ ಉದ್ಯೋಗವನ್ನು ಹುಡುಕುತ್ತಿದ್ದೇನೆ") },
      { value: "working", label: copy("Working", "ಕೆಲಸ ಮಾಡುತ್ತಿದ್ದೇನೆ") },
      { value: "returning", label: copy("Previously worked and seeking work", "ಈ ಹಿಂದೆ ಕೆಲಸ ಮಾಡಿದ್ದೇನೆ, ಈಗ ಕೆಲಸ ಹುಡುಕುತ್ತಿದ್ದೇನೆ") },
      { value: "other", label: copy("Other", "ಇತರೆ") },
    ],
  },
  {
    name: "goal",
    label: copy("What would you like help with first?", "ಮೊದಲು ನಿಮಗೆ ಯಾವ ರೀತಿಯ ಸಹಾಯ ಬೇಕು?"),
    required: true,
    choices: [
      { value: "career-path", label: copy("Choosing a career path", "ವೃತ್ತಿ ಮಾರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡುವುದು") },
      { value: "internship-job", label: copy("Finding an internship or job", "ಇಂಟರ್ನ್‌ಶಿಪ್ ಅಥವಾ ಉದ್ಯೋಗ ಹುಡುಕುವುದು") },
      { value: "resume-interview", label: copy("Résumé and interview preparation", "ರೆಸ್ಯೂಮ್ ಮತ್ತು ಸಂದರ್ಶನಕ್ಕೆ ಸಿದ್ಧತೆ") },
      { value: "job-skills", label: copy("Building job skills", "ಉದ್ಯೋಗಕ್ಕೆ ಬೇಕಾದ ಕೌಶಲ್ಯಗಳನ್ನು ಬೆಳೆಸುವುದು") },
      { value: "career-change", label: copy("Changing careers", "ವೃತ್ತಿ ಬದಲಾವಣೆ") },
      { value: "unsure", label: copy("Unsure", "ಇನ್ನೂ ನಿರ್ಧರಿಸಿಲ್ಲ") },
    ],
  },
  {
    name: "preferredLanguage",
    label: copy("Preferred language for guidance", "ಮಾರ್ಗದರ್ಶನಕ್ಕೆ ಆದ್ಯತೆಯ ಭಾಷೆ"),
    required: true,
    choices: [
      { value: "kn", label: copy("Kannada", "ಕನ್ನಡ") },
      { value: "en", label: copy("English", "ಇಂಗ್ಲಿಷ್") },
      { value: "either", label: copy("Either", "ಯಾವುದಾದರೂ ಒಂದು") },
    ],
  },
  { name: "qualification", label: copy("Current course or highest qualification", "ಪ್ರಸ್ತುತ ಕೋರ್ಸ್ ಅಥವಾ ಉನ್ನತ ವಿದ್ಯಾರ್ಹತೆ"), required: false, type: "text", maxLength: 160 },
  { name: "district", label: copy("District where you live", "ನೀವು ವಾಸಿಸುವ ಜಿಲ್ಲೆ"), required: false, type: "text", maxLength: 100 },
] as const satisfies readonly GuidanceField[];

export const guidanceRegistration = {
  fields: [...guidanceContactFields, ...guidanceNeedsFields],
  title: copy("Register for guidance", "ಮಾರ್ಗದರ್ಶನಕ್ಕಾಗಿ ನೋಂದಣಿ"),
  intro: copy(
    "Tell us what kind of career guidance you’re looking for and how our team can reach you.",
    "ನಿಮಗೆ ಯಾವ ರೀತಿಯ ವೃತ್ತಿ ಮಾರ್ಗದರ್ಶನ ಬೇಕು ಮತ್ತು ನಮ್ಮ ತಂಡ ನಿಮ್ಮನ್ನು ಹೇಗೆ ಸಂಪರ್ಕಿಸಬಹುದು ಎಂಬುದನ್ನು ತಿಳಿಸಿ.",
  ),
  contactHeading: copy("Contact details", "ಸಂಪರ್ಕ ವಿವರಗಳು"),
  needsHeading: copy("Guidance needs", "ಮಾರ್ಗದರ್ಶನದ ಅಗತ್ಯಗಳು"),
  choose: copy("Select an option", "ಒಂದು ಆಯ್ಕೆಯನ್ನು ಆರಿಸಿ"),
  required: copy("Fields marked * are required.", "* ಗುರುತಿರುವ ವಿವರಗಳನ್ನು ಕಡ್ಡಾಯವಾಗಿ ನಮೂದಿಸಿ."),
  optional: copy("optional", "ಐಚ್ಛಿಕ"),
  privacy: copy(
    "We’ll use your details to contact you about the guidance you request.",
    "ನೀವು ಕೇಳಿದ ಮಾರ್ಗದರ್ಶನದ ಕುರಿತು ನಿಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಲು ಈ ವಿವರಗಳನ್ನು ಬಳಸುತ್ತೇವೆ.",
  ),
  submit: copy("Submit registration", "ನೋಂದಣಿ ಸಲ್ಲಿಸಿ"),
  saving: copy("Submitting…", "ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ…"),
  pending: copy(
    "You can try the fields below. To submit a registration during setup, use the existing Google Form.",
    "ಕೆಳಗಿನ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ ನೋಡಬಹುದು. ಈ ಪುಟ ಸಿದ್ಧವಾಗುವವರೆಗೆ ನೋಂದಾಯಿಸಲು ಈಗಿರುವ Google Form ಬಳಸಿ.",
  ),
  fallback: copy("Open guidance Google Form", "ಮಾರ್ಗದರ್ಶನದ Google Form ತೆರೆಯಿರಿ"),
};

export type { GuidanceField };
