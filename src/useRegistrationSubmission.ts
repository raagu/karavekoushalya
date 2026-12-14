import { useEffect, useRef, useState, type FormEvent } from "react";

export function useRegistrationSubmission(endpoint: string) {
  const submitted = useRef(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    function restoreForm(event: PageTransitionEvent) {
      if (event.persisted) {
        submitted.current = false;
        setSaving(false);
      }
    }
    window.addEventListener("pageshow", restoreForm);
    return () => window.removeEventListener("pageshow", restoreForm);
  }, []);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    if (!endpoint || submitted.current) {
      event.preventDefault();
      return;
    }
    const id = event.currentTarget.elements.namedItem("requestId");
    if (id instanceof HTMLInputElement) id.value = crypto.randomUUID?.() ?? "";
    submitted.current = true;
    setSaving(true);
  }

  return { onSubmit, saving };
}
