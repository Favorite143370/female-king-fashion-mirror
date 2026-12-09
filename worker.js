const FORM_SUBMIT_URL = "https://formsubmit.app/f/ngvwmne7nf";
const TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const ALLOWED_HOSTNAMES = new Set([
  "femalekingfashion.com",
  "www.femalekingfashion.com"
]);
const MAX_REQUEST_BODY_BYTES = 32 * 1024;
const MAX_UPSTREAM_RESPONSE_BYTES = 8 * 1024;
const UPSTREAM_TIMEOUT_MS = 10_000;

const ALLOWED_FORM_FIELDS = new Set([
  "_subject",
  "_next",
  "_template",
  "_honey",
  "cf-turnstile-response",
  "Customer Name",
  "Phone Number",
  "Customer Email",
  "Outfit Type",
  "Preferred Date",
  "Preferred Time",
  "Outfit Description",
  "Contact Consent"
]);

const OUTFIT_TYPES = new Set([
  "Women's wear",
  "Children's wear",
  "Hoodies and joggers",
  "Traditional outfit",
  "Wedding outfit",
  "Other"
]);
const APPOINTMENT_TIMES = new Set(["Morning", "Afternoon", "Evening"]);
const CONTACT_CONSENT = "Agreed to be contacted about appointment";

class RequestInputError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function apiResponse(response) {
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Permissions-Policy", "camera=(), microphone=()");
  headers.set("Cache-Control", "no-store");

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => {
    const replacements = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };
    return replacements[character];
  });
}

function errorPage(message, status) {
  return apiResponse(new Response(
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
          <p>${escapeHtml(message)}</p>
          <a href="/#appointment">Return to the appointment form</a>
        </main>
      </body>
    </html>`,
    {
      status,
      headers: { "Content-Type": "text/html; charset=utf-8" }
    }
  ));
}

function contentTypeIsSupported(request) {
  const [mediaType, ...parameters] = (request.headers.get("Content-Type") || "")
    .split(";");

  if (mediaType.trim().toLowerCase() !== "application/x-www-form-urlencoded") {
    return false;
  }

  return parameters.every(parameter =>
    /^charset\s*=\s*"?utf-8"?$/i.test(parameter.trim())
  );
}

async function cancelReader(reader) {
  try {
    await reader.cancel();
  } catch (error) {
    // The stream may already have been cancelled or closed.
  }
}

async function readLimitedStream(stream, limitBytes) {
  if (!stream) {
    return new Uint8Array();
  }

  const reader = stream.getReader();
  const chunks = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }

      totalBytes += value.byteLength;
      if (totalBytes > limitBytes) {
        await cancelReader(reader);
        throw new RangeError("Stream exceeded its configured size limit.");
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const result = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return result;
}

async function readRequestBody(request) {
  const contentLength = request.headers.get("Content-Length");
  if (contentLength !== null) {
    if (!/^\d+$/.test(contentLength.trim())) {
      throw new RequestInputError(400, "The form request could not be read. Please reload the page and try again.");
    }
    if (Number(contentLength) > MAX_REQUEST_BODY_BYTES) {
      throw new RequestInputError(413, "This form is too large. Please shorten your description and try again.");
    }
  }

  try {
    return await readLimitedStream(request.body, MAX_REQUEST_BODY_BYTES);
  } catch (error) {
    if (error instanceof RangeError) {
      throw new RequestInputError(413, "This form is too large. Please shorten your description and try again.");
    }
    throw new RequestInputError(400, "The submitted form could not be read. Please reload the page and try again.");
  }
}

function parseFormBody(bodyBytes) {
  let bodyText;
  try {
    bodyText = new TextDecoder("utf-8", { fatal: true }).decode(bodyBytes);
  } catch (error) {
    throw new RequestInputError(400, "The submitted form could not be read. Please reload the page and try again.");
  }

  if (/%(?![0-9a-f]{2})/i.test(bodyText)) {
    throw new RequestInputError(400, "The submitted form could not be read. Please reload the page and try again.");
  }

  const fields = new Map();
  for (const [name, value] of new URLSearchParams(bodyText)) {
    if (!ALLOWED_FORM_FIELDS.has(name) || fields.has(name)) {
      throw new RequestInputError(400, "The form contains unexpected or repeated fields. Please reload the page and try again.");
    }
    fields.set(name, value);
  }
  return fields;
}

function characterCount(value) {
  return Array.from(value).length;
}

function hasDisallowedControlCharacters(value, allowTextFormatting) {
  const pattern = allowTextFormatting
    ? /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/
    : /[\u0000-\u001f\u007f]/;
  return pattern.test(value);
}

function validateEmail(value) {
  if (
    value.length > 254 ||
    /\s/.test(value) ||
    hasDisallowedControlCharacters(value, false)
  ) {
    return false;
  }

  const atIndex = value.indexOf("@");
  if (
    atIndex <= 0 ||
    atIndex !== value.lastIndexOf("@") ||
    atIndex === value.length - 1
  ) {
    return false;
  }

  const localPart = value.slice(0, atIndex);
  const domain = value.slice(atIndex + 1);
  if (
    characterCount(localPart) > 64 ||
    localPart.startsWith(".") ||
    localPart.endsWith(".") ||
    localPart.includes("..") ||
    !/^[\p{L}\p{N}!#$%&'*+/=?^_`{|}~.-]+$/u.test(localPart) ||
    !/^[\p{L}\p{N}.-]+$/u.test(domain)
  ) {
    return false;
  }

  let asciiDomain;
  try {
    asciiDomain = new URL(`https://${domain}`).hostname;
  } catch (error) {
    return false;
  }

  if (asciiDomain.length > 253) {
    return false;
  }

  const labels = asciiDomain.split(".");
  return labels.length >= 2 && labels.every(label =>
    label.length > 0 &&
    label.length <= 63 &&
    !label.startsWith("-") &&
    !label.endsWith("-") &&
    /^[a-z0-9-]+$/i.test(label)
  );
}

function validatePhone(value) {
  if (value.length > 32 || hasDisallowedControlCharacters(value, false)) {
    return false;
  }

  const extension = value.match(/\s*(?:ext\.?|x|#)\s*\d{1,6}$/i);
  const mainNumber = extension
    ? value.slice(0, extension.index).trim()
    : value;

  if (!/^(?:\+|00)?[0-9\s().-]+$/.test(mainNumber)) {
    return false;
  }

  const digitCount = mainNumber.replace(/\D/g, "").length;
  return digitCount >= 7 && digitCount <= 15;
}

function currentBusinessDate() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function isValidBusinessDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsedDate = new Date(`${value}T00:00:00.000Z`);
  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== value
  ) {
    return false;
  }

  return value >= currentBusinessDate();
}

function validateAppointment(fields) {
  const honeypot = fields.get("_honey");
  if (typeof honeypot === "string" && honeypot.trim() !== "") {
    return { honeypot: true };
  }

  const name = (fields.get("Customer Name") || "").trim();
  if (!name || characterCount(name) > 120 || hasDisallowedControlCharacters(name, false)) {
    return { error: "Please enter your full name using no more than 120 characters." };
  }

  const phone = (fields.get("Phone Number") || "").trim();
  if (!phone || !validatePhone(phone)) {
    return { error: "Please enter a valid phone number, including its country code if applicable." };
  }

  const email = (fields.get("Customer Email") || "").trim();
  if (!email || !validateEmail(email)) {
    return { error: "Please enter a valid email address." };
  }

  const outfitType = (fields.get("Outfit Type") || "").trim();
  if (!OUTFIT_TYPES.has(outfitType)) {
    return { error: "Please select one of the listed outfit types." };
  }

  const preferredDate = (fields.get("Preferred Date") || "").trim();
  if (!isValidBusinessDate(preferredDate)) {
    return { error: "Please choose a valid appointment date that is today or later in Nigeria." };
  }

  const preferredTime = (fields.get("Preferred Time") || "").trim();
  if (!APPOINTMENT_TIMES.has(preferredTime)) {
    return { error: "Please select one of the listed preferred times." };
  }

  const outfitDescription = (fields.get("Outfit Description") || "").trim();
  if (
    characterCount(outfitDescription) > 2000 ||
    hasDisallowedControlCharacters(outfitDescription, true)
  ) {
    return { error: "Please keep your outfit description within 2,000 characters." };
  }

  if (fields.get("Contact Consent") !== CONTACT_CONSENT) {
    return { error: "Please confirm that we may contact you about this appointment request." };
  }

  const token = fields.get("cf-turnstile-response");
  if (typeof token !== "string" || token.trim() === "" || token.length > 4096) {
    return { error: "Please complete the security check and submit the form again." };
  }

  return {
    token,
    values: {
      "Customer Name": name,
      "Phone Number": phone,
      "Customer Email": email,
      "Outfit Type": outfitType,
      "Preferred Date": preferredDate,
      "Preferred Time": preferredTime,
      "Outfit Description": outfitDescription,
      "Contact Consent": CONTACT_CONSENT
    }
  };
}

function isJsonContentType(response) {
  return (response.headers.get("Content-Type") || "")
    .split(";")[0]
    .trim()
    .toLowerCase() === "application/json";
}

async function cancelResponseBody(response) {
  if (response.body) {
    const reader = response.body.getReader();
    await cancelReader(reader);
    reader.releaseLock();
  }
}

async function withUpstreamTimeout(operation) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  try {
    return await operation(controller.signal);
  } finally {
    clearTimeout(timeoutId);
  }
}

function parseJson(bytes) {
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
}

function submissionUnconfirmedPage(status) {
  return errorPage(
    "We couldn't confirm whether your request was received. Please check your email or contact us before submitting again.",
    status
  );
}

export default {
  async fetch(request, env) {
    const requestUrl = new URL(request.url);
    if (!requestUrl.pathname.startsWith("/api/")) {
      return env.ASSETS.fetch(request);
    }

    if (requestUrl.pathname !== "/api/appointment") {
      return apiResponse(new Response("Not found", { status: 404 }));
    }

    if (request.method !== "POST") {
      return apiResponse(new Response("Method not allowed", {
        status: 405,
        headers: {
          Allow: "POST",
          "Content-Type": "text/plain; charset=utf-8"
        }
      }));
    }

    if (!ALLOWED_HOSTNAMES.has(requestUrl.hostname)) {
      return errorPage("Appointments can only be submitted through the official website.", 403);
    }

    if (!env.TURNSTILE_SECRET_KEY) {
      console.error("Missing TURNSTILE_SECRET_KEY Worker secret.");
      return errorPage("The security check is temporarily unavailable. Please try again later.", 500);
    }

    if (!contentTypeIsSupported(request)) {
      return errorPage("The form could not be submitted in this format. Please reload the page and try again.", 415);
    }

    let fields;
    try {
      fields = parseFormBody(await readRequestBody(request));
    } catch (error) {
      if (error instanceof RequestInputError) {
        return errorPage(error.message, error.status);
      }
      console.error("Could not read the appointment form submission.");
      return errorPage("The submitted form could not be read. Please reload the page and try again.", 400);
    }

    const appointment = validateAppointment(fields);
    if (appointment.honeypot) {
      console.error("Appointment honeypot was filled.");
      return errorPage("The form could not be processed. Please check the details and try again.", 400);
    }
    if (appointment.error) {
      return errorPage(appointment.error, 400);
    }

    const verificationData = new URLSearchParams({
      secret: env.TURNSTILE_SECRET_KEY,
      response: appointment.token,
      idempotency_key: crypto.randomUUID()
    });
    const clientIp = request.headers.get("CF-Connecting-IP");
    if (clientIp) {
      verificationData.set("remoteip", clientIp);
    }

    let verificationResult;
    try {
      verificationResult = await withUpstreamTimeout(async signal => {
        const response = await fetch(TURNSTILE_VERIFY_URL, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: verificationData,
          signal
        });

        if (!response.ok) {
          await cancelResponseBody(response);
          return { httpStatus: response.status };
        }
        if (!isJsonContentType(response)) {
          await cancelResponseBody(response);
          return { invalidResponse: true };
        }

        const body = await readLimitedStream(response.body, MAX_UPSTREAM_RESPONSE_BYTES);
        try {
          return { result: parseJson(body) };
        } catch (error) {
          return { invalidResponse: true };
        }
      });
    } catch (error) {
      console.error("Could not complete the Turnstile verification request.");
      return errorPage("The security check could not be completed. Please try again later.", 502);
    }

    if (verificationResult.httpStatus) {
      console.error("Turnstile verification returned HTTP", verificationResult.httpStatus);
      return errorPage("The security check could not be completed. Please try again later.", 502);
    }

    const verification = verificationResult.result;
    if (
      verificationResult.invalidResponse ||
      !verification ||
      typeof verification !== "object" ||
      Array.isArray(verification) ||
      typeof verification.success !== "boolean" ||
      typeof verification.hostname !== "string" ||
      typeof verification.action !== "string"
    ) {
      console.error("Turnstile verification returned an unexpected response.");
      return errorPage("The security check could not be completed. Please try again later.", 502);
    }

    if (
      !verification.success ||
      verification.hostname !== requestUrl.hostname ||
      !ALLOWED_HOSTNAMES.has(verification.hostname) ||
      verification.action !== "appointment"
    ) {
      return errorPage("The security check expired or could not be verified. Please return to the form and try again.", 403);
    }

    const outgoingForm = new FormData();
    outgoingForm.append("_subject", "New Tailoring Appointment Request");
    outgoingForm.append("_template", "table");
    for (const [name, value] of Object.entries(appointment.values)) {
      outgoingForm.append(name, value);
    }

    let formSubmitResult;
    try {
      formSubmitResult = await withUpstreamTimeout(async signal => {
        const response = await fetch(FORM_SUBMIT_URL, {
          method: "POST",
          headers: {
            Accept: "application/json",
            Origin: requestUrl.origin
          },
          body: outgoingForm,
          signal
        });

        if (!response.ok) {
          await cancelResponseBody(response);
          return { httpStatus: response.status };
        }
        if (!isJsonContentType(response)) {
          await cancelResponseBody(response);
          return { invalidResponse: true };
        }

        const body = await readLimitedStream(response.body, MAX_UPSTREAM_RESPONSE_BYTES);
        try {
          return { result: parseJson(body) };
        } catch (error) {
          return { invalidResponse: true };
        }
      });
    } catch (error) {
      console.error("Could not confirm the appointment request with FormSubmit.app.");
      return submissionUnconfirmedPage(error && error.name === "AbortError" ? 504 : 502);
    }

    if (formSubmitResult.httpStatus) {
      console.error("FormSubmit.app returned HTTP", formSubmitResult.httpStatus);
      if (formSubmitResult.httpStatus === 429) {
        return submissionUnconfirmedPage(429);
      }
      return submissionUnconfirmedPage(502);
    }

    const providerResult = formSubmitResult.result;
    if (
      formSubmitResult.invalidResponse ||
      !providerResult ||
      typeof providerResult !== "object" ||
      Array.isArray(providerResult) ||
      providerResult.ok !== true
    ) {
      console.error("FormSubmit.app did not confirm the appointment submission.");
      return submissionUnconfirmedPage(502);
    }

    const thankYouUrl = new URL("../thank-you.html", requestUrl);
    return apiResponse(new Response(null, {
      status: 303,
      headers: { Location: thankYouUrl.href }
    }));
  }
};
