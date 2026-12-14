import { guidanceContactFields, guidanceNeedsFields, guidanceRegistration, type GuidanceField } from "./guidanceContent";
import { guidanceEndpoint } from "./guidanceEndpoint";
import { SiteLink } from "./navigation";
import { guidanceRegistrationUrl, type Lang } from "./siteContent";
import { useRegistrationSubmission } from "./useRegistrationSubmission";
import GuidanceResume from "./GuidanceResume";

function GuidanceFields({ fields, lang }: { fields: readonly GuidanceField[]; lang: Lang }) {
  return (
    <div className="guidance-fields">
      {fields.map((field) => {
        const id = `guidance-${field.name}`;
        return (
          <div className="guidance-field" key={field.name}>
            <label htmlFor={id}>
              {field.label[lang]}
              {field.required ? (
                <span aria-hidden="true"> *</span>
              ) : (
                <span> ({guidanceRegistration.optional[lang]})</span>
              )}
            </label>
            {"choices" in field ? (
              <select id={id} name={field.name} required={field.required} defaultValue="">
                <option value="">{guidanceRegistration.choose[lang]}</option>
                {field.choices.map((choice) => (
                  <option key={choice.value} value={choice.value}>{choice.label[lang]}</option>
                ))}
              </select>
            ) : (
              <input
                id={id}
                name={field.name}
                type={field.type}
                autoComplete={field.autoComplete}
                required={field.required}
                maxLength={field.maxLength}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function GuidancePage({ lang }: { lang: Lang }) {
  const { onSubmit, saving } = useRegistrationSubmission(guidanceEndpoint);
  const content = guidanceRegistration;

  return (
    <>
      <section className="page-intro">
        <div className="container">
          <p className="breadcrumbs">
            <SiteLink page="join">{lang === "en" ? "Get involved" : "ನಮ್ಮೊಂದಿಗೆ ಸೇರಿ"}</SiteLink>
            <span aria-hidden="true">/</span>
            <span>{content.title[lang]}</span>
          </p>
          <h1 id="guidance-title">{content.title[lang]}</h1>
          <p className="page-description">{content.intro[lang]}</p>
        </div>
      </section>
      <section className="section guidance-registration">
        <div className="container">
          {!guidanceEndpoint && (
            <p className="guidance-fallback">
              {content.pending[lang]}{" "}
              <a className="text-link" href={guidanceRegistrationUrl} target="_blank" rel="noopener noreferrer">
                {content.fallback[lang]}
              </a>
            </p>
          )}
          <form
            className="guidance-form"
            id="guidance-registration"
            aria-labelledby="guidance-title"
            action={guidanceEndpoint || undefined}
            method="post"
            onSubmit={onSubmit}
          >
            <p className="guidance-required">{content.required[lang]}</p>
            <fieldset>
              <legend>{content.contactHeading[lang]}</legend>
              <GuidanceFields fields={guidanceContactFields} lang={lang} />
            </fieldset>
            <fieldset>
              <legend>{content.needsHeading[lang]}</legend>
              <GuidanceFields fields={guidanceNeedsFields} lang={lang} />
            </fieldset>
            <GuidanceResume lang={lang} />
            <input type="hidden" name="lang" value={lang} />
            <input type="hidden" name="requestId" />
            <p id="guidance-privacy">{content.privacy[lang]}</p>
            <button className="button button-primary" type="submit" disabled={!guidanceEndpoint || saving} aria-describedby="guidance-privacy">
              {saving ? content.saving[lang] : content.submit[lang]}
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
