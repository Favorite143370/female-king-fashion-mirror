# Female King Fashion Mirror — complete website source

This is a responsive website built with HTML, CSS and JavaScript. Its appointment form uses a Cloudflare Worker for Turnstile verification before forwarding submissions to FormSubmit.

## Open the website
1. Extract this ZIP file.
2. Open `index.html` in a browser, or open the folder in VS Code and use Live Server.
3. The website can be previewed as static files, but appointment submissions require the Cloudflare Worker described below.

## Add the 25 collection photos
There are five categories, with five photo slots each. Add JPG images using these exact filenames:

- `assets/collections/womens/womens-1.jpg` through `womens-5.jpg`
- `assets/collections/children/children-1.jpg` through `children-5.jpg`
- `assets/collections/streetwear/jogger.jpg`, `jogger-1.png`, `jogger-2.png`, `jogger-3.jpg`, and `jogger-4.jpg`
- `assets/collections/fabrics/fabrics-1.jpg` through `fabrics-5.jpg`
- `assets/collections/wedding/wedding-1.jpg` through `wedding-5.jpg`

If you use PNG or WebP, change `.jpg` to the correct extension in `script.js`. Missing photos show labelled placeholders until you add them.

## Update business details
Open `script.js` and edit the `BUSINESS` settings at the top:
- `whatsapp`: WhatsApp number in international format with digits only (current value is the number previously supplied).
- `address`: exact public business address. Leave blank until confirmed.
- `facebook`, `tiktok`, `instagram`: full profile/page URLs. Leave blank if an account is not active yet; blank social accounts are not displayed.

The Google Map and directions link activate automatically after an address is entered. Use a public shop/studio address, not a private home address unless the owner approves publishing it.

## Add real customer reviews
In `script.js`, edit the `reviews` array. For each review, set the customer's approved display name, service/order detail, genuine review text and optional image path. Add customer photos as `assets/reviews/review-1.jpg`, `review-2.jpg`, and `review-3.jpg`. Obtain permission before publishing customer names, comments or photographs. Do not publish the sample review text as real testimonials.

## Appointment, measurements and newsletter forms
The appointment form sends submissions to the business email configured for its FormSubmit.app form. Measurement submissions continue to use the existing FormSubmit.co configuration for `femalekingfashionmirror@gmail.com`; newsletter subscriptions continue to use `femalekingfashionm@mail.com`. Confirm the configured recipients and complete any required email verification before publishing. FormSubmit is a third-party service; review its current privacy and data-handling terms before collecting customer details. Measurement entries can include personal sizing information, so only request and retain them as needed for an order.

The appointment form displays Cloudflare Turnstile and posts to `/api/appointment`. This repository includes `wrangler.jsonc` to deploy the site assets and Worker together, with the Worker handling `/api/*` and static files served through its `ASSETS` binding. From the project folder, run `npx wrangler login` and `npx wrangler deploy`. Keep the Turnstile secret in Worker settings as the `TURNSTILE_SECRET_KEY` secret binding; never put it in HTML, JavaScript, or this repository. The public site key is in the appointment form's `cf-turnstile` element in `index.html`. The Worker verifies the token with Cloudflare, removes it, and posts the remaining form data to the FormSubmit.app endpoint using `FormData` and `Accept: application/json`. It redirects to `thank-you.html` only when FormSubmit.app returns JSON with `ok: true`. Do not enable a second CAPTCHA for this FormSubmit.app form; the Worker already verifies Turnstile. In FormSubmit.app, configure the business notification email and the honeypot field name `_honey`; if the form's domain allowlist is enabled, include the deployed website hostname. Test on a domain registered with the Turnstile widget; opening the page directly as a `file://` URL will not validate.

The appointment form is a request, not a confirmed booking. Customers can leave unknown measurements blank, select one unit for all entries, or arrange to be measured in person. Newsletter signup is voluntary and includes an opt-in checkbox; provide a working unsubscribe process before sending newsletter updates.

After FormSubmit accepts an appointment request, customers are redirected to `thank-you.html`, where they can continue to WhatsApp or return to the homepage. The confirmation-page WhatsApp button uses the same business number as the site links in `script.js`; update both if the number changes.

The measurement form asks the customer to choose Pants, Baby gown, Gown, Skirt or Shirt, then reveals only that garment's checklist. Hidden garment fields are excluded from the submission. A short measuring guide is included above the fields.

## Edit the brand story and contact text
Edit the text directly in `index.html`. The current About text is starter copy and should be updated with the owner's actual story before publishing.

## Publish for free
You can deploy this static folder to Cloudflare Pages or GitHub Pages. A custom domain is optional and can be connected later. Test all WhatsApp, social, map and image links on both phone and desktop before sharing the website publicly.

## Notes
- No online payment, cart, inventory management or customer database is included. Enquiries go to WhatsApp.
- Appointment, measurement and newsletter form submissions use FormSubmit and require recipient verification; they are not stored in a website database.
- Facebook, TikTok and Instagram only appear after valid profile links are entered.
- The Google Map is intentionally left inactive until the exact public business address is confirmed.
- Customer review cards are sample placeholders, not real endorsements.
