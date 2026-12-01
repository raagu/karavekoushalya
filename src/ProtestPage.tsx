import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import LeadershipPortrait from "./LeadershipPortrait";
import { SiteLink } from "./navigation";
import { protest } from "./protestContent";
import { supportEndpoint, supportNameMaxLength } from "./protestSupport";
import type { Lang } from "./siteContent";

export default function ProtestPage({ lang }: { lang: Lang }) {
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

  function submitSupport(event: FormEvent<HTMLFormElement>) {
    if (!supportEndpoint || submitted.current) {
      event.preventDefault();
      return;
    }
    const id = event.currentTarget.elements.namedItem("requestId");
    if (id instanceof HTMLInputElement) id.value = crypto.randomUUID?.() ?? "";
    submitted.current = true;
    setSaving(true);
  }

  return (
    <div className="protest-page">
      <section className="page-intro protest-hero" aria-labelledby="protest-title">
        <div className="container">
          <p className="breadcrumbs">
            <SiteLink page="home">{lang === "en" ? "Home" : "ಮುಖಪುಟ"}</SiteLink>
            <span aria-hidden="true">/</span>
            <span>{protest.navigation[lang]}</span>
          </p>
          <div className="protest-hero-grid">
            <div className="protest-hero-copy">
              <h1 id="protest-title">{protest.title[lang]}</h1>
              <p className="protest-event-date">
                <time dateTime="2026-12-12">{protest.date[lang]}</time>
              </p>
              <p className="page-description protest-support-statement">
                {protest.supportStatement[lang]}
              </p>
              <form
                id="support-form"
                className="protest-support"
                action={supportEndpoint || undefined}
                method="post"
                onSubmit={submitSupport}
              >
                <label htmlFor="support-name">{protest.name[lang]}</label>
                <div className="protest-support-controls">
                  <input
                    id="support-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    maxLength={supportNameMaxLength}
                    aria-describedby="support-notice"
                    required
                    disabled={!supportEndpoint}
                  />
                  <button
                    type="submit"
                    className="button button-primary"
                    disabled={!supportEndpoint || saving}
                  >
                    {saving ? protest.submitting[lang] : protest.submit[lang]}
                  </button>
                </div>
                <input type="hidden" name="lang" value={lang} />
                <input type="hidden" name="requestId" />
                <p id="support-notice" className="protest-privacy">
                  {supportEndpoint ? protest.privacy[lang] : protest.pending[lang]}
                </p>
              </form>
              <details className="protest-details">
                <summary>
                  {protest.detailsLabel[lang]}
                  <ChevronDown size={16} aria-hidden="true" />
                </summary>
                <p>{protest.purpose[lang]}</p>
                <p>
                  <strong>{protest.routeLabel[lang]}. </strong>
                  {protest.route[lang]}
                </p>
              </details>
            </div>
            <LeadershipPortrait
              lang={lang}
              transparent
              sizes="(max-width: 680px) 120px, (max-width: 960px) 280px, 360px"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
