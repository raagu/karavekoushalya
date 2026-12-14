import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { copy, type Lang } from "./siteContent";

export const resumeByteLimit = 2_000_000;

const messages = {
  label: copy("Upload résumé (optional)", "ರೆಸ್ಯೂಮ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ (ಐಚ್ಛಿಕ)"),
  hint: copy(
    "One PDF up to 2 MB. Only authorized guidance staff can access it.",
    "2 MB ವರೆಗಿನ ಒಂದು PDF. ಮಾರ್ಗದರ್ಶನ ತಂಡದ ಅಧಿಕೃತ ಸಿಬ್ಬಂದಿಗೆ ಮಾತ್ರ ಇದು ಲಭ್ಯ.",
  ),
  reading: copy("Preparing your PDF…", "ನಿಮ್ಮ PDF ಸಿದ್ಧಪಡಿಸಲಾಗುತ್ತಿದೆ…"),
  invalid: copy("Choose a PDF of up to 2 MB or remove the attachment.", "2 MB ವರೆಗಿನ PDF ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ಲಗತ್ತನ್ನು ತೆಗೆದುಹಾಕಿ."),
  unreadable: copy("The file couldn’t be read. Choose it again or remove it.", "ಫೈಲ್ ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ತೆಗೆದುಹಾಕಿ."),
  remove: copy("Remove résumé", "ರೆಸ್ಯೂಮ್ ತೆಗೆದುಹಾಕಿ"),
};

type ResumeStatus = "empty" | "reading" | "ready" | "invalid" | "unreadable";

function readResume(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== "string" || !result.includes(";base64,")) {
        reject(new Error("Unable to read PDF"));
        return;
      }
      resolve(result.split(";base64,")[1].replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""));
    };
    reader.onerror = () => reject(reader.error);
    reader.onabort = () => reject(new Error("PDF read aborted"));
    reader.readAsDataURL(file);
  });
}

export default function GuidanceResume({ lang }: { lang: Lang }) {
  const [interactive, setInteractive] = useState(false);
  const [status, setStatus] = useState<ResumeStatus>("empty");
  const inputRef = useRef<HTMLInputElement>(null);
  const payloadRef = useRef<HTMLInputElement>(null);
  const selection = useRef(0);

  useEffect(() => {
    setInteractive(true);
    return () => { selection.current++; };
  }, []);

  const message = status === "reading" || status === "invalid" || status === "unreadable"
    ? messages[status][lang]
    : "";

  useEffect(() => {
    inputRef.current?.setCustomValidity(message);
  }, [message]);

  function updateStatus(next: ResumeStatus) {
    const validity = next === "reading" || next === "invalid" || next === "unreadable"
      ? messages[next][lang]
      : "";
    inputRef.current?.setCustomValidity(validity);
    setStatus(next);
  }

  async function selectResume(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    const current = ++selection.current;
    const payload = payloadRef.current;
    if (!payload) return;
    payload.value = "";
    if (!file) {
      updateStatus("empty");
      return;
    }
    if (file.size === 0 || file.size > resumeByteLimit) {
      updateStatus("invalid");
      return;
    }

    updateStatus("reading");
    try {
      const signature = await file.slice(0, 5).text();
      if (current !== selection.current) return;
      if (signature !== "%PDF-") {
        updateStatus("invalid");
        return;
      }
      const encoded = await readResume(file);
      if (current !== selection.current) return;
      payload.value = encoded;
      updateStatus("ready");
    } catch {
      if (current === selection.current) updateStatus("unreadable");
    }
  }

  function removeResume() {
    selection.current++;
    if (inputRef.current) inputRef.current.value = "";
    if (payloadRef.current) payloadRef.current.value = "";
    updateStatus("empty");
    inputRef.current?.focus();
  }

  // Keep the original registration form usable with JavaScript disabled.
  if (!interactive) return null;

  return (
    <div className="guidance-field guidance-resume">
      <label htmlFor="guidance-resume">{messages.label[lang]}</label>
      <input
        id="guidance-resume"
        type="file"
        accept="application/pdf,.pdf"
        ref={inputRef}
        onChange={selectResume}
        aria-describedby="guidance-resume-hint guidance-resume-status"
        aria-invalid={status === "invalid" || status === "unreadable" || undefined}
      />
      <input type="hidden" name="resumePdf" ref={payloadRef} />
      <p id="guidance-resume-hint">{messages.hint[lang]}</p>
      {status !== "empty" && (
        <button className="text-link" type="button" onClick={removeResume}>
          {messages.remove[lang]}
        </button>
      )}
      <p id="guidance-resume-status" role="status">{message}</p>
    </div>
  );
}
