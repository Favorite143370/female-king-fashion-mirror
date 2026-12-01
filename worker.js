const FORM_SUBMIT_URL = "https://formsubmit.co/ajax/femalekingfashionmirror@gmail.com";
const TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

function errorPage(message, status) {
  return new Response(
    `<!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Appointment request issue | Female King Fashion Mirror</title>
      </head>
      <body>
        <main>
          <h1>We couldn't complete your appointment request</h1>
          <p>${message}</p>
          <a href="/#appointment">Return to the appointment form</a>
        </main>
      </body>
    </html>`,
    {
      status,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store"
      }
    }
  );
}

export default {
  async fetch(request, env) {
    const requestUrl = new URL(request.url);
    if (!requestUrl.pathname.startsWith("/api/")) {
      return env.ASSETS.fetch(request);
    }

    if (requestUrl.pathname !== "/api/appointment") {
      return new Response("Not found", { status: 404 });
    }

    if (request.method !== "POST") {
      return new Response("Method not allowed", {
        status: 405,
        headers: { Allow: "POST" }
      });
    }

    if (!env.TURNSTILE_SECRET_KEY) {
      console.error("Missing TURNSTILE_SECRET_KEY Worker secret.");
      return errorPage("The security check is temporarily unavailable. Please try again later.", 500);
    }

    let formData;
    try {
      formData = await request.formData();
    } catch (error) {
      console.error("Could not read the appointment form submission.");
      return errorPage("The submitted form could not be read. Please return to the form and try again.", 400);
    }

    const token = formData.get("cf-turnstile-response");
    if (typeof token !== "string" || !token) {
      return errorPage("Please complete the security check and submit the form again.", 400);
    }

    const siteUrl = requestUrl;
    const verificationData = new URLSearchParams({
      secret: env.TURNSTILE_SECRET_KEY,
      response: token,
      idempotency_key: crypto.randomUUID()
    });
    const clientIp = request.headers.get("CF-Connecting-IP");
    if (clientIp) verificationData.set("remoteip", clientIp);

    let verification;
    try {
      const verificationResponse = await fetch(TURNSTILE_VERIFY_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: verificationData
      });
      if (!verificationResponse.ok) {
        console.error("Turnstile verification returned HTTP", verificationResponse.status);
        return errorPage("The security check could not be completed. Please try again later.", 502);
      }
      verification = await verificationResponse.json();
    } catch (error) {
      console.error("Could not complete the Turnstile verification request.");
      return errorPage("The security check could not be completed. Please try again later.", 502);
    }

    if (
      !verification.success ||
      verification.hostname !== siteUrl.hostname ||
      verification.action !== "appointment"
    ) {
      return errorPage("The security check expired or could not be verified. Please return to the form and try again.", 403);
    }

    formData.delete("cf-turnstile-response");
    formData.delete("_next");

    const thankYouUrl = new URL("../thank-you.html", siteUrl);
    formData.set("_captcha", "false");

    const formSubmitData = Object.create(null);
    for (const [name, value] of formData.entries()) {
      if (typeof value !== "string") {
        return errorPage("This form contains an unsupported field. Please contact us for help.", 400);
      }
      formSubmitData[name] = value;
    }

    let formSubmitResponse;
    try {
      formSubmitResponse = await fetch(FORM_SUBMIT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify(formSubmitData)
      });
    } catch (error) {
      console.error("Could not forward the appointment request to FormSubmit.");
      return errorPage("We couldn't send your request just now. Please try again later.", 502);
    }

    if (!formSubmitResponse.ok) {
      const retryAfter = formSubmitResponse.headers.get("Retry-After");
      console.error(
        "FormSubmit returned HTTP",
        formSubmitResponse.status,
        "Retry-After:",
        retryAfter || "not provided"
      );
      if (formSubmitResponse.status === 429) {
        return errorPage(
          "FormSubmit is temporarily limiting appointment submissions. Please wait before trying again. If you have already submitted, check your email before resubmitting.",
          429
        );
      }
      return errorPage("We couldn't send your request just now. Please try again later.", 502);
    }

    let formSubmitResult;
    try {
      formSubmitResult = await formSubmitResponse.json();
    } catch (error) {
      console.error("FormSubmit returned a non-JSON response.");
      return errorPage("We couldn't confirm that your request was received. Please contact us before submitting again.", 502);
    }

    if (
      !formSubmitResult ||
      typeof formSubmitResult !== "object" ||
      (formSubmitResult.success !== true && formSubmitResult.success !== "true")
    ) {
      console.error("FormSubmit did not confirm the appointment submission.");
      return errorPage("We couldn't confirm that your request was received. Please contact us before submitting again.", 502);
    }

    return Response.redirect(thankYouUrl.href, 303);
  }
};
