import {
  ArrowDown,
  ArrowUpRight,
  ChevronDown,
  LockKeyhole,
  Users,
} from "lucide-react";
import { useRef } from "react";
import LeadershipPortrait from "./LeadershipPortrait";
import { SiteLink } from "./navigation";
import {
  protest,
  protestSupportFormUrl,
  supportFormLinks,
} from "./protestContent";
import type { Lang } from "./siteContent";

export default function ProtestPage({ lang }: { lang: Lang }) {
  const supportHeading = useRef<HTMLHeadingElement>(null);
  const form = supportFormLinks(protestSupportFormUrl, lang);
  return (
    <div className="protest-page">
      <section className="protest-hero" aria-labelledby="protest-title">
        <div className="container">
          <p className="breadcrumbs">
            <SiteLink page="home">{lang === "en" ? "Home" : "ಮುಖಪುಟ"}</SiteLink>
            <span aria-hidden="true">/</span>
            <span>{protest.navigation[lang]}</span>
          </p>
          <div className="protest-hero-grid">
            <div className="protest-hero-copy">
              <p className="section-label">
                <span aria-hidden="true" />
                {protest.eyebrow[lang]}
              </p>
              <h1 id="protest-title">{protest.title[lang]}</h1>
              <p className="protest-event-date">
                <time dateTime="2026-12-12">{protest.date[lang]}</time>
              </p>
              <p className="protest-introduction">{protest.purpose[lang]}</p>
              <p
                id="protest-support-statement"
                className="protest-support-statement"
              >
                {protest.supportStatement[lang]}
              </p>
              <a
                className="button button-primary"
                href="#support-form"
                aria-describedby="protest-support-statement protest-support-note"
                onClick={(event) => {
                  event.preventDefault();
                  supportHeading.current?.focus({ preventScroll: true });
                  supportHeading.current?.scrollIntoView({
                    behavior: window.matchMedia(
                      "(prefers-reduced-motion: reduce)",
                    ).matches
                      ? "instant"
                      : "smooth",
                    block: "start",
                  });
                }}
              >
                {protest.action[lang]}
                <ArrowDown size={18} aria-hidden="true" />
              </a>
              <p id="protest-support-note" className="protest-support-note">
                {protest.supportNote[lang]}
              </p>
              <details className="protest-route">
                <summary>
                  {protest.routeLabel[lang]}
                  <ChevronDown size={16} aria-hidden="true" />
                </summary>
                <p>{protest.route[lang]}</p>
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

      <section
        className="section protest-support"
        aria-labelledby="support-form"
      >
        <div className="container">
          <div className="protest-support-heading">
            <span className="protest-support-icon">
              <Users size={24} aria-hidden="true" />
            </span>
            <div>
              <h2 id="support-form" ref={supportHeading} tabIndex={-1}>
                {protest.supportTitle[lang]}
              </h2>
              <p>
                {form
                  ? protest.supportIntroduction[lang]
                  : protest.pending[lang]}
              </p>
            </div>
          </div>
          <div className="protest-privacy">
            <LockKeyhole size={19} aria-hidden="true" />
            <p>{protest.privacy[lang]}</p>
          </div>
          {form && (
            <div className="protest-form-panel">
              <div className="protest-form-toolbar">
                <p id="support-form-help">{protest.fallbackHelp[lang]}</p>
                <a
                  href={form.responder}
                  className="text-link"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="support-form-fallback"
                >
                  {protest.fallback[lang]}
                  <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              </div>
              <iframe
                key={form.embed}
                className="protest-form-frame"
                src={form.embed}
                title={protest.formTitle[lang]}
                aria-describedby="support-form-help"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                data-testid="support-form-frame"
              />
            </div>
          )}
          <p className="protest-submission-note">
            {protest.submissionNote[lang]}
          </p>
        </div>
      </section>
    </div>
  );
}
