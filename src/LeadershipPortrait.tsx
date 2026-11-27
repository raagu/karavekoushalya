import type { Lang } from "./siteContent";

export default function LeadershipPortrait({
  lang,
  large = false,
  transparent = false,
  sizes = "(max-width: 600px) calc(100vw - 48px), 420px",
}: {
  lang: Lang;
  large?: boolean;
  transparent?: boolean;
  sizes?: string;
}) {
  return (
    <figure
      className={`leadership-portrait${large ? " leadership-portrait-large" : ""}${transparent ? " leadership-portrait-transparent" : ""}`}
    >
      {!transparent && (
        <div className="portrait-top">
          <span className="mini-flag" aria-hidden="true" />
          <span>
            {lang === "en"
              ? "KARNATAKA RAKSHANA VEDIKE"
              : "ಕರ್ನಾಟಕ ರಕ್ಷಣಾ ವೇದಿಕೆ"}
          </span>
        </div>
      )}
      <div className="portrait-photo">
        <img
          src={`${import.meta.env.BASE_URL}images/narayana-gowda-transparent.webp`}
          srcSet={`${import.meta.env.BASE_URL}images/narayana-gowda-transparent-480.webp 480w, ${import.meta.env.BASE_URL}images/narayana-gowda-transparent-960.webp 960w, ${import.meta.env.BASE_URL}images/narayana-gowda-transparent.webp 1254w`}
          sizes={sizes}
          width="400"
          height="400"
          fetchPriority="high"
          decoding="async"
          alt={
            lang === "en"
              ? "Portrait of T. A. Narayana Gowda"
              : "ಟಿ ಎ ನಾರಾಯಣ ಗೌಡರ ಭಾವಚಿತ್ರ"
          }
        />
      </div>
      <figcaption>
        <span>
          {lang === "en" ? "UNDER THE LEADERSHIP OF" : "ಇವರ ನೇತೃತ್ವದಲ್ಲಿ"}
        </span>
        <h2>{lang === "en" ? "T. A. Narayana Gowda" : "ಟಿ ಎ ನಾರಾಯಣ ಗೌಡರು"}</h2>
        <p>
          {lang === "en"
            ? "Karnataka Rakshana Vedike"
            : "ಕರ್ನಾಟಕ ರಕ್ಷಣಾ ವೇದಿಕೆ"}
        </p>
      </figcaption>
    </figure>
  );
}
