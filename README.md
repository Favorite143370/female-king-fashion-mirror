# Female King Fashion Mirror

Responsive fashion-business website built with HTML, CSS, browser JavaScript, and a Cloudflare Worker for appointment verification and forwarding. It has no application framework, package manifest, local database, or build step.

## Features

- Homepage brand story, collections, services, customer reviews, contact details, and Google Maps.
- Appointment, measurement, and newsletter forms.
- Cloudflare Turnstile verification for appointment requests.
- Training Gallery with three sections, image enlargement, native video controls/audio, and automatic pausing of other videos when one starts.
- Responsive layouts for desktop, tablet, and mobile.

## Project structure

```text
.
├── .assetsignore             # Files excluded from public static assets
├── .gitignore                # Files excluded from Git
├── README.md                 # Project and maintenance guide
├── index.html                # Homepage and customer forms
├── styles.css                # Shared site styles
├── script.js                 # Homepage content and interactions
├── training-gallery.html     # Training Gallery
├── training-gallery.js       # Gallery navigation, lightbox, and video behavior
├── thank-you.html            # Appointment confirmation page
├── worker.js                 # Appointment API and static asset handler
├── wrangler.jsonc            # Cloudflare Worker and asset configuration
└── assets/
    ├── brand/                # Hero, logo, favicon, and Training Gallery banner
    ├── collections/          # Five categories, five photos per category
    ├── gallery/
    │   ├── creative-moments/
    │   ├── learning-in-progress/
    │   └── training-journey/
    └── reviews/              # Review photographs
```

`.git/` is Git-managed metadata and is not website content. All five collection groups, three gallery groups, and review images are used by the current site.

### Main files

- `index.html`: homepage structure, brand story, forms, and review consent statement.
- `styles.css`: shared visual design and responsive styles.
- `script.js`: homepage business settings, dynamic collection slots and reviews, social/WhatsApp links, maps, menu, and measurement form behavior.
- `training-gallery.html` / `training-gallery.js`: gallery markup and interactions.
- `thank-you.html`: appointment confirmation and its direct WhatsApp link.
- `worker.js`: `/api/appointment` handling and fallback to the static asset binding.
- `wrangler.jsonc`: Worker entry point, root asset directory, `ASSETS` binding, `/api/*` Worker-first routing, and deployment/observability options.
- `_headers`: low-risk response headers for Cloudflare Workers static assets; Worker-generated API responses set equivalent headers in `worker.js`.
- `.assetsignore`: prevents project-only, local, and sensitive files from being uploaded as public assets. Keep it alongside the configured asset directory.
- `.gitignore`: prevents local-only and sensitive files from being added to Git.

## Preview and testing

For layout and static content, open the project in VS Code and use a local static server. Opening `index.html` directly with a `file://` URL can show the page, but Turnstile and the same-origin appointment API require a deployed Worker and a hostname registered with the Turnstile widget.

Before publishing, check all three HTML pages at desktop, tablet, and mobile widths; inspect the browser console and network panel for missing assets; test image enlargement and video controls; and verify form configuration in the relevant provider dashboards. Do not submit a live appointment, measurement, or newsletter form as a test without approval. No automated test runner or build command is currently configured.

## Editing homepage content and brand story

Edit visible homepage copy in `index.html`. The approved brand story is in the `#about` section as six separate paragraphs. Preserve its wording and paragraph structure unless the business owner approves a change. The story styles are scoped to that section in `styles.css`.

The homepage review cards, collection headings, business social links, WhatsApp links, map address, and measurement checklist are partly generated or configured in `script.js`. Keep data and filenames consistent with the existing code.

## Collection images

The homepage creates five slots for each category in `script.js`. Keep the existing paths when replacing photos. Current filenames are:

| Category folder | Current files |
| --- | --- |
| `assets/collections/womens/` | `womens-1.jpg`, `womens-2.jpeg`, `womens-3.jpg` through `womens-5.jpg` |
| `assets/collections/children/` | `children-1.jpeg` through `children-5.jpeg` |
| `assets/collections/streetwear/` | `jogger.jpg`, `jogger-1.png`, `jogger-2.png`, `jogger-3.jpg`, `jogger-4.jpg` |
| `assets/collections/fabrics/` | `fabrics_1.jpg` through `fabrics_5.jpg` |
| `assets/collections/wedding/` | `wedding_1.jpg` through `wedding_5.jpg` |

The current dynamic fallbacks for women's, children's, fabrics, and wedding photos try `.jpg` and `.jpeg` names with hyphens or underscores; children use their own matching pattern. Streetwear uses the five explicit filenames above. PNG and WebP files are **not** fallback candidates for the dynamic categories. To use another extension, update the corresponding candidate paths in `script.js` as well. If every candidate is missing, the slot falls back to its labelled placeholder. Keep names lowercase and hyphenated for future additions where practical; do not rename existing files without updating and checking references.

## Customer reviews and consent

Review text, display names, details, and image paths are in the `reviews` array in `script.js`. The current image paths are `assets/reviews/review-1.jpg` through `review-3.jpg`. Do not invent endorsements or publish a customer’s name, review, or photograph without the business owner confirming authenticity and appropriate permission. The homepage currently displays a statement that reviews and photos are published with consent; that statement is not proof that permission has been obtained for any particular item.

The repository’s previous guidance and source comments describe review entries as samples/placeholders. Confirm their status with the business owner before presenting them as genuine reviews.

## Training Gallery media, links, and banner

The three existing gallery sections are “Our Training Journey”, “Learning in Progress”, and “Our Creative Moments”. Keep their headings and update the matching markup in `training-gallery.html` when adding media:

- `assets/gallery/training-journey/`: `training-journey-01.jpg` and `training-journey-02.mp4` through `training-journey-04.mp4`.
- `assets/gallery/learning-in-progress/`: `learning-in-progress-01.jpg` through `learning-in-progress-03.jpg`.
- `assets/gallery/creative-moments/`: `creative-moments-01.png`, `creative-moments-02.jpeg`, `creative-moments-03.mp4`, and `creative-moments-04.mp4`.

Gallery images use the existing same-page lightbox. Videos retain native controls and audio; the gallery script pauses other videos when a different video starts. Do not add autoplay or remove native controls. If replacing a file, keep its path or update the matching HTML source and verify playback.

The banner is `assets/brand/FB_IMG_1796612744183.png` (original 1672 × 941 pixels). It is displayed centered at up to 850 pixels wide, preserves its proportions, and opens in the existing lightbox. To replace it, update the image source and verify the lightbox, responsive size, and image proportions. Do not change the logo or favicon as part of banner maintenance.

Training Gallery Facebook link labels and destinations are anchors in `training-gallery.html`. Update only the intended `href`; retain the readable link label, `target="_blank"`, and `rel="noopener noreferrer"`. Homepage social profile links are configured in `script.js`.

## Business contact settings

The `BUSINESS` object at the top of `script.js` contains homepage WhatsApp, social profile, and map-address settings. A configured address is displayed on the homepage and used for Google Maps/directions; only publish a business location the owner has confirmed is appropriate to share.

Homepage WhatsApp links are generated from `BUSINESS.whatsapp`. The thank-you page has a separate `wa.me` destination in `thank-you.html`; keep it synchronized with the homepage setting. Use the international country code and number as digits only in `wa.me` paths (no plus sign, spaces, or punctuation). The two destinations currently match.

## Forms and appointment processing

- **Appointment:** `index.html` posts URL-encoded form data to the same-origin `/api/appointment` endpoint. The Worker accepts only POST requests to that exact path and requires the request hostname and verified Turnstile hostname to be `femalekingfashion.com` or `www.femalekingfashion.com`, with the existing `appointment` action. It enforces a 32 KiB streamed request-body limit, rejects unsupported content types, repeated or unexpected fields, and validates all customer fields before forwarding anything.
- Appointment validation requires a trimmed name (maximum 120 Unicode characters), phone number (maximum 32 characters and 7–15 main digits, with common international formatting), email address (maximum 254 characters), one of the existing outfit and time choices, a valid non-past `YYYY-MM-DD` preferred date in the `Africa/Lagos` business time zone, and the existing contact-consent value. The outfit description is optional and limited to 2,000 Unicode characters. Matching HTML length limits improve the form experience; Worker checks remain authoritative.
- The appointment `_honey` value is checked by the Worker and a filled value is never forwarded. The Worker builds a new FormSubmit payload from validated appointment fields only, sets the existing `_subject` and `_template` values itself, and omits the Turnstile token, `_next`, honeypot, and all other browser-controlled provider fields.
- Turnstile and FormSubmit requests have approximately 10-second timeouts and bounded 8 KiB response bodies. Turnstile responses are checked for the expected JSON structure. FormSubmit must return JSON with `ok === true` before the Worker redirects to `thank-you.html`; uncertain delivery failures receive a neutral message advising customers to check before resubmitting. The page confirms receipt of an appointment request, not a confirmed booking.
- The client temporarily disables the appointment submit button after native form validation and a Turnstile token are present. This reduces accidental repeat clicks but does not provide server-side deduplication.
- **Turnstile:** the public site key and widget are in `index.html`; the secret is read from the Worker environment as `TURNSTILE_SECRET_KEY`. Set the secret through Cloudflare Worker secrets or the Wrangler secret interface; never put it in HTML, browser JavaScript, README, `vars`, or Git. The site key is public by design. Keep the Cloudflare Turnstile hostname list synchronized with both approved production hostnames.
- `workers_dev` remains enabled, but the account-specific `workers.dev` URL is not recorded in this repository. The production hostname allowlist deliberately rejects appointment submissions through any `workers.dev` hostname. Static preview pages may load there, but successful appointment testing requires an approved production hostname and the matching Turnstile configuration. Do not add arbitrary preview or development hosts to the allowlist.
- **Measurements and newsletter:** these forms submit directly from `index.html` to their configured FormSubmit.co recipients. They do not pass through the appointment Worker.
- **Privacy and logging:** the Worker does not log customer values, form bodies, Turnstile tokens, secrets, or upstream response bodies. It retains coarse error-category and status logging. Cloudflare invocation logging remains configured in `wrangler.jsonc`; review dashboard access, actual metadata fields, and retention. Appointment data is forwarded to FormSubmit for email delivery and is not stored in an application database by this Worker.
- **Remaining protections:** no dashboard or application rate limit, Durable Object, or persistent idempotency store is configured. The measurement and newsletter forms bypass the Worker and do not receive its server-side validation or size controls. These items require separate review. FormSubmit is a third-party processor; review its terms and the business’s data-handling obligations. Measurement fields contain personal sizing information, so request and retain only what is needed. Newsletter signup is optional and requires a working unsubscribe process before sending updates.

The low-risk static response headers in `_headers` are `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, and a camera/microphone `Permissions-Policy`. The Worker sets equivalent headers and `Cache-Control: no-store` on API responses. No enforced Content-Security-Policy, HSTS, COEP, CORP, or restrictive cross-origin policy is configured; assess those separately for third-party compatibility.

## Cloudflare hosting and deployment

`wrangler.jsonc` configures `worker.js` as the entry point, the repository root as the static assets directory, `ASSETS` as the binding, and `/api/*` to run through the Worker first. Cloudflare Workers processes the root `_headers` file for static asset responses; it is configuration and is not served as a public asset. `workers_dev` is enabled. The repository does not declare an account subdomain, custom domain, or route; the actual `workers.dev` URL and deployed hostname must be confirmed in Cloudflare. The Worker intentionally allows appointment submissions only on the two production hostnames documented above.

The appointment API requires the Worker. A static-only host such as GitHub Pages, or a static deployment without an equivalent backend, will not provide `/api/appointment`.

When an approved deployment is planned, use the configured Wrangler project from its root:

```powershell
npx wrangler login
npx wrangler deploy
```

Deployment also requires the Worker secret and provider configuration to be set in the appropriate dashboards. No deployment was performed as part of these documentation instructions.

## Security and project-file handling

- Never commit `.env` files, `.dev.vars`, private keys, provider credentials, customer submissions, or local backups.
- `.gitignore` protects the local Git working tree; `.assetsignore` separately controls what Wrangler may publish from the root asset directory.
- Keep Worker secrets in the Cloudflare secret store. Do not log form payloads, contact details, Turnstile tokens, or secrets.
- Confirm review/photo permission and the public map location with the business owner. Do not treat website consent copy as evidence of individual consent.
- The site loads Google Fonts and Cloudflare Turnstile externally; the map embeds Google Maps. Appointment verification/forwarding and the measurement/newsletter forms use their configured FormSubmit services. Facebook/social destinations are links, not embedded feeds.
- Review current Cloudflare dashboard settings for domains, HTTPS, access to `workers.dev`, rules, logging, and retention; these cannot all be established from repository files alone.

## Git and GitHub workflow

Review local changes before sharing them:

```powershell
git status --short
git diff --check
git diff
```

After review and approval, stage only intended paths, inspect the staged diff, then commit and push to the intended branch. Never add secrets or customer data. Do not use destructive reset/checkout commands to clear changes you did not make.

```powershell
git add -- README.md
git diff --cached --check
git diff --cached
git commit -m "Describe the reviewed changes"
git push origin HEAD
```

The commands above are examples only. Replace the staged path with the exact files you have reviewed, and push only to the intended branch after approval.

## Troubleshooting and maintenance

- Missing collection photos: confirm the actual filename/extension above and inspect the candidate order in `script.js`.
- Appointment fails: verify the Worker is deployed, the secret exists in its environment, the Turnstile hostname and action match, and FormSubmit.app is configured for the deployment. Direct `file://` preview cannot verify the appointment flow.
- Measurement/newsletter issues: verify the corresponding FormSubmit configuration and recipient verification; these forms bypass `worker.js`.
- Missing gallery media: check the matching `src`/`source` path in `training-gallery.html`; inspect the browser network panel.
- Before future edits, preserve existing uncommitted changes, review each diff, check desktop/tablet/mobile layouts, and avoid moving assets unless every reference and Wrangler setting is updated.

Use lowercase kebab-case for new filenames where practical. Keep the current lightweight HTML/CSS/JavaScript and Worker structure; no framework or build system is required by this project.
