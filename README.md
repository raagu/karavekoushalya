# Karave Koushalya

The Kannada / English website for the Karave Koushalya initiative under Karnataka Rakshana Vedike. Built with React, TypeScript and Vite.

## Run locally

Requires Node.js 22.18 or newer and npm.

```sh
npm ci
npm run dev -- --port 5178 --strictPort
```

Open `http://127.0.0.1:5178`. Kannada is the default language. The English/Kannada links preserve the selected language in the URL, across reloads and browser history. A saved browser preference is used for older hash links.

## Website structure

- **Home:** a concise introduction, a transparent portrait of T. A. Narayana Gowda (ಟಿ ಎ ನಾರಾಯಣ ಗೌಡರು), vision, mission and three program summaries.
- **About us:** the initiative’s purpose, leadership, principles and optional future direction.
- **Our programs:** skills and certification, career guidance and mentorship, employment and entrepreneurship. Further details expand on request.
- **Agraha campaign:** bilingual information about the announced 12 December 2026 march, with a Name field and an I support button.
- **Get involved:** three public options—people seeking guidance, mentors, and companies/partners. Guidance opens a bilingual registration page on the website. Mentor registration opens its Google Form. Administrator access stays in the footer.

Older career-pathway and mentorship links still open the relevant program information.

All dark surfaces and navy accents share `#0a132c`, including the header, footer, invitation section, portrait frames, headings and home page primary action. The existing semantic navy/blue colour tokens resolve to that shared shade; shadows retain their opacity. The home introduction now contrasts it with light pearl, warm ivory and mist blue, navy headings and emphasis with dark slate body text. The home page's navy primary action, white sections and light blue-grey program area keep the palette restrained. **Karave / ಕರವೇ is yellow; Koushalya / ಕೌಶಲ್ಯ is red**, in the header and footer. The larger, warm gold organisation subtitle has a gold accent beside it; responsive sizes keep the logo, name, subtitle and navigation aligned. English uses locally bundled Inter; Kannada uses Noto Sans Kannada. The supplied Kannada “ಕ” / gear logo and transparent portrait remain the brand assets. The supplied Gemini reference informed the initial visual theme; the current light home page follows the user's subsequent direction.

The presentation uses a compact header with aligned controls and a gold underline for the active page. Larger supporting text, balanced section spacing and quieter secondary actions improve readability. Guidance registration receives the primary action style on the Get involved page; partner and administrator options retain their coming-soon dialogs. The light home page background and unified dark colour remain unchanged.

## Current scope

Guidance registration posts to a dedicated Apps Script deployment backed by the existing guidance Google Form and its linked Sheet. Applicants can optionally attach one PDF résumé up to 2 MB. Apps Script stores the PDF in restricted Drive storage and adds the file link to the response. Until an endpoint is configured, the registration page offers the existing Google Form. Mentor registration links to `https://forms.gle/YnSzaPG25uEhjYDS9` in a new tab. Partner and footer administrator options display **The option coming soon**. A separate Apps Script deployment handles campaign support. Only the language preference is stored in the browser.

Services and partnerships remain plans in development. No existing enrollment totals, unconfirmed partners, government approvals, guaranteed jobs or funding approvals are presented as achievements.

## Campaign support form setup

1. In the existing Agraha Google Form, keep one required **Short answer** question titled **ನಿಮ್ಮ ಹೆಸರು**. Remove the city, phone and checkbox questions. Set **Collect email addresses** to **Do not collect**, turn off **Limit to 1 response** and **View results summary**, and keep the form accepting responses. Keep the response spreadsheet private if linked.
2. Sign in to a Google account that can edit the form and create a project at [Google Apps Script](https://script.google.com/). Copy the entire [Code.gs](apps-script/Code.gs) into the editor and save it.
3. Under **Project Settings → Script properties**, add **AGRAHA_FORM_ID**. Use the ID between `/d/` and `/edit` in the form's **editor** URL. If the editor URL is `https://docs.google.com/forms/d/FORM_ID/edit`, the value is `FORM_ID`.
4. In the editor, select **checkCampaignForm** from the function menu and click **Run**. Approve the Google Forms permission. The execution log should confirm that the form is ready and its response spreadsheet is linked. This check creates no response. If the log contains just start and finish notices, verify the function selected in **Executions**.
5. Choose **Deploy → New deployment → Web app**. Select **Execute as Me** and **Who has access: Anyone**, then deploy. Keep the project private. Copy the public web app URL ending in `/exec`. Opening it while signed out should show a link back to the campaign.
6. Configure the public URL in `src/protestSupport.ts`. A local build can override it with `VITE_AGRAHA_SUPPORT_URL`. Updating the same Apps Script deployment version keeps its URL. If a replacement deployment gets a new URL, update the site configuration and redeploy GitHub Pages.

The website sends only the name, page language and a retry identifier. The confirmation page is hosted by Google and links back to the campaign. It confirms success after the Forms write succeeds. Apps Script keeps the form ID in its project settings and the account authorization on Google's side. The public code contains no account credentials. Tests intercept the website POST and use simulated Google services for the Apps Script.

For a signed-out end-to-end check, use a temporary copy of the form and deploy a separate test project against that copy. If using the campaign form directly, a successful submission creates a real response. Before reporting totals, account for duplicates and spam. The button discourages accidental repeat clicks and caches recent attempts. Anonymous visitors can still submit again, and Google enforces Apps Script quotas.

## Guidance registration setup

1. Create a separate [Google Apps Script](https://script.google.com/) project using the Google account that can edit the existing [guidance form](https://forms.gle/GD4aqzcX7ezvwxQj7). Paste [Guidance.gs](apps-script/Guidance.gs) into the new project's script editor and save.
2. In **Project Settings → Script properties**, set `GUIDANCE_FORM_ID` to the ID between `/d/` and `/edit` in the guidance form's editor URL. Keep the form accepting responses, its response Sheet linked, and automatic email collection, **Limit to 1 response** and **View results summary** off.
3. Create a dedicated Drive folder. Set **General access** to **Restricted** and grant access to the staff who handle guidance. Set `GUIDANCE_RESUME_FOLDER_ID` in **Script properties** to the ID from the folder URL after `/folders/`.
4. Run **prepareGuidanceForm** in the editor and approve Forms and Drive access. The setup checks the folder and response destinations, keeps the earlier questions and responses, and adds the optional **Résumé PDF link** field. It can be run again to verify the mapping. Running **checkGuidanceForm** checks readiness without creating a response or file.
5. Publish the project as a **Web app** with **Execute as Me** and **Who has access: Anyone**. When updating an existing installation, select **Deploy → Manage deployments → Edit → New version** to retain the same public `/exec` URL. The website uses `publishedGuidanceEndpoint` in `src/guidanceEndpoint.ts`. Override with `VITE_GUIDANCE_REGISTRATION_URL` for test builds. Keep both IDs in Google Script properties.
6. Verify one approved résumé submission while signed out. Confirm the Form and linked Sheet contain the same response with a Drive link, authorized staff can open the PDF, and signed-out viewers get an access prompt. Test an attachment close to the 2 MB limit across the live HTTP connection. Automated tests intercept submissions and simulate Google Forms and Drive.

If the website reports that it couldn’t attach the résumé, run **checkGuidanceResumeUpload** in the script editor. It verifies the mapping and attempts to create a temporary file and link it to a draft response. The check moves its test file to Trash and leaves the response Sheet untouched.

The site sends optional PDF bytes to Apps Script alongside the form fields. The script checks the size, PDF signature and end marker before writing the file. The PDF stays in Drive and only its restricted link is recorded in Forms and Sheets. If writing to Drive fails, the applicant can retry or register without the attachment. A file created before an unconfirmed Forms write is kept private for reconciliation.

## Build and check

```sh
npm run build
npm run build:project
npm test
npm run test:deployment
npm run preview
```

Production files are written to `dist/`. The React views are rendered at build time into complete HTML documents for `/kn/`, `/en/` and each language’s `about/`, `programs/`, `join/`, `guidance-registration/` and `december-12/` paths. GitHub Pages serves the directory indexes directly, so no SPA fallback or server runtime is required. The root landing page has `/kn/` as its canonical. Existing `#/home`, `#/about`, `#/programs`, `#/join`, `#/pathways` and `#/mentorship` links migrate to the matching clean language URL.

`npm run build:project` creates an independent compatibility build in `dist-project/` with `/karavekoushalya/` as its asset and navigation base. Only `dist/` is published to the custom domain.

Browser checks cover desktop and mobile layouts, header alignment, Kannada/English persistence, leadership/vision/mission content, expandable program information, legacy links, registration dialogs, focus handling and automated accessibility. If needed, install the browser with `npx playwright install chromium`. The configuration can reuse an installed Chromium cache or `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`.

The deployment checks serve `dist/` and `dist-project/` at isolated origins without a missing-file fallback. They verify all language pages with JavaScript disabled, canonical and reciprocal language links, structured data, sharing metadata, the sitemap, robots.txt, security policy, real 404 responses, asset loading, client navigation, reloads, browser history and registration behaviour. Build both outputs before running these checks. The temporary test servers use ports 4174 and 4175; they are not production servers.

The requested yellow/red wordmark is a logotype. Accessibility checks apply the WCAG 1.4.3 logotype contrast exemption only to the marked name text; navigation, organisation subtitles, body text and all other accessibility rules remain checked.

## GitHub Pages

The repository is `https://github.com/raagu/karavekoushalya`. Keep **Settings → Pages → Build and deployment → Source** set to **GitHub Actions**.

`.github/workflows/deploy.yml` installs the locked dependencies with Node.js 24, builds the website, checks the desktop/mobile app and production assets, then uploads only `dist/` and deploys it to the `github-pages` environment. Pushes to `main` deploy after the checks pass. Pull requests run the checks without publishing. The workflow can also be run manually from the Actions tab on `main`.

The public website address is `https://karavekoushalya.com/`. The earlier `https://raagu.github.io/karavekoushalya/` address redirects through GitHub Pages to the custom domain. Deployment progress and the final website URL appear in the Actions run. No personal access token is required by the workflow; its deployment job uses GitHub's short-lived token with Pages and identity permissions.

Vite’s default asset base is `/`. The compatibility build uses `SITE_BASE_PATH=/karavekoushalya/` and a separate output directory. Application links, images and font assets all use the selected base. Canonical and language-alternative URLs always identify the HTTPS custom-domain pages.

### Technical SEO and browser security

Every generated page contains its visible content, a language-specific title and description, a canonical URL, reciprocal `kn`/`en`/`x-default` language links, Open Graph/Twitter preview metadata and accurate Organization/WebSite/WebPage structured data. Inner pages also contain breadcrumb structured data. No unsupported certifications, affiliations, reviews, dates or operating-program claims are added. `sitemap.xml` lists the canonical pages without invented update dates; `robots.txt` permits crawling and advertises the sitemap. Program focus queries use the main program page as their canonical.

The delivery images use transparent lossless WebP encoding with responsive sizes; originals are retained. `scripts/optimize-images.py` reproduces the assets with Pillow in an isolated maintenance environment. No image-generation service or image-processing dependency is needed to build or run the website.

Generated documents include a restrictive Content Security Policy and referrer policy. The policy permits this site’s scripts, styles, fonts and images, blocks embedded frames and plugins, and restricts native form submissions to the configured Apps Script deployment and Google’s response origin. Development builds omit the production CSP so Vite’s development tooling can work. A meta CSP does not provide server-side rate limiting, DDoS protection, HSTS or clickjacking headers.

`.github/workflows/site-health.yml` checks the published language pages, sitemap, crawler file, redirects and certificate expiry daily at 08:00 India time and on manual dispatch. `npm run check:live` runs the same read-only check locally. A missing HTTPS redirect or certificate issue correctly causes a failed health check; it must be fixed in the hosting account rather than hidden in application code. GitHub controls scheduled workflow execution and account notification preferences.

### Domain-owner actions outside the website source

1. In [GitHub Pages settings](https://github.com/raagu/karavekoushalya/settings/pages), enable **Enforce HTTPS**. The connected repository token used during implementation could read the settings but lacked administration permission to change them. Verify HTTP and the old GitHub URL redirect to HTTPS, and that `https://www.karavekoushalya.com/` has a valid certificate and redirects to the apex domain. DNS already points the apex to GitHub’s four Pages addresses and `www` to `raagu.github.io`; do not remove the existing domain-verification TXT record.
2. In Google Search Console, verify the domain if necessary, submit `https://karavekoushalya.com/sitemap.xml`, and inspect representative Kannada/English URLs. Verification and indexing reports require the owner’s Google account. Eligibility, indexing and rankings are separate; no application change can guarantee a particular Google position.
3. For configurable bot filtering and rate limits, an edge-service account and domain connection are required. No Cloudflare account is connected. When adding one, import and review all current DNS records, preserve email and verification records, use strict origin TLS, allow verified Google/Bing crawlers, and test both languages and both registration links. Select rules using the available plan and actual traffic. GitHub Pages’ origin remains a consideration when evaluating protection against direct-origin traffic.
4. Configure header-only protections at the hosting/edge layer, including `X-Content-Type-Options: nosniff` and a `Content-Security-Policy` header with `frame-ancestors 'none'`. Enable HSTS only after HTTPS works for every address it covers. An `_headers` file is not used as a pretend GitHub Pages configuration.
5. Review Google Forms’ own response access and spam settings separately. A website WAF does not protect submissions made directly to Google Forms. Requiring Google sign-in limits access and needs an explicit accessibility/usability decision.

To roll back a site change, revert the relevant source commit and push the revert to `main`; the same checks and deployment run again.

## Content and assets

- `src/siteContent.ts`: concise bilingual content used by the current website.
- `src/App.tsx`: views, navigation and registration dialogs.
- `src/ProtestPage.tsx` and `src/protestContent.ts`: campaign page, bilingual copy and dedicated form configuration.
- `src/styles.css`: the corporate theme and responsive layouts.
- `src/content.ts`: the earlier detailed program reference, retained for future development.
- `public/images/narayana-gowda.jpeg`: the supplied original portrait, retained as a source asset.
- `public/images/narayana-gowda-transparent.png`: the transparent source retained for the responsive WebP delivery versions on the Home and About pages.
- `public/images/karave-koushalya-logo-v3.png`: the Kannada-and-skill logo.

The source vision is the user-provided `karave_koushalya.md`. The current Kannada name is **ಟಿ ಎ ನಾರಾಯಣ ಗೌಡರು**, as corrected by the user. Fonts are bundled locally with their SIL Open Font Licenses in `public/fonts/`. The website makes no third-party font or image requests.

The previous website source is preserved in `backups/karave-koushalya-before-redesign-2026-11-10.zip`. Restore those source files and rebuild to return to that version.

The source files changed for the Gemini-inspired theme are preserved in `backups/karave-koushalya-before-gemini-theme-2026-11-10.zip`. Restore those files and rebuild to return to the previous theme.

The source files from immediately before the royal blue header and home page update are in `backups/karave-koushalya-before-blue-header-2026-11-10.zip`.

The source files from before the light home page refinement are in `backups/karave-koushalya-before-light-home-2026-11-10.zip`.

Native registration, authentication, website data storage and configurable edge bot protection remain future work. The custom domain is configured; the owner must complete the account actions above. Guidance and mentor registration currently use the linked Google Forms.
