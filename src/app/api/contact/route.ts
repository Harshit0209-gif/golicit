import { company } from "@/content/site";
import { validateEnquiry, type Enquiry } from "@/lib/enquiry";

/**
 * Contact form delivery. Configure one of these in the hosting environment (see .env.example):
 *   RESEND_API_KEY       sends the enquiry as an email
 *   CONTACT_WEBHOOK_URL  posts the enquiry as JSON
 * With neither set, the route answers 503 and the form offers email instead.
 * It never reports success for a message that was not delivered.
 */

const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

// Per server instance only. Add the host's firewall rate limit if abuse appears.
function limited(ip: string) {
  const now = Date.now();
  if (hits.size > 1000) hits.clear();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) return true;
  hits.set(ip, [...recent, now]);
  return false;
}

async function deliver(enquiry: Enquiry): Promise<"sent" | "unconfigured" | "failed"> {
  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL, CONTACT_WEBHOOK_URL } = process.env;
  const signal = AbortSignal.timeout(10_000);

  let request: Promise<Response>;
  if (RESEND_API_KEY) {
    request = fetch("https://api.resend.com/emails", {
      method: "POST",
      signal,
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: CONTACT_FROM_EMAIL || "Golicit Website <website@golicit.in>",
        to: [CONTACT_TO_EMAIL || company.email],
        reply_to: enquiry.email,
        subject: `Website enquiry: ${enquiry.projectType} from ${enquiry.name}`,
        text: [
          `Name: ${enquiry.name}`,
          `Email: ${enquiry.email}`,
          `Company: ${enquiry.company || "Not given"}`,
          `Project type: ${enquiry.projectType}`,
          "",
          enquiry.message,
        ].join("\n"),
      }),
    });
  } else if (CONTACT_WEBHOOK_URL) {
    request = fetch(CONTACT_WEBHOOK_URL, {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...enquiry, receivedAt: new Date().toISOString() }),
    });
  } else {
    return "unconfigured";
  }

  try {
    const res = await request;
    if (res.ok) return "sent";
    console.error("Contact delivery rejected with status", res.status);
  } catch (error) {
    console.error("Contact delivery failed", error);
  }
  return "failed";
}

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.includes("application/json"))
    return Response.json({ error: "Unsupported request." }, { status: 415 });

  const raw = await request.text();
  if (raw.length > 20_000) return Response.json({ error: "Message is too large." }, { status: 413 });

  let body: Record<string, unknown>;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") throw new Error("not an object");
    body = parsed;
  } catch {
    return Response.json({ error: "Unsupported request." }, { status: 400 });
  }

  // Honeypot: real visitors never see or fill this field.
  if (body.website) return Response.json({ ok: true });

  const { data, errors } = validateEnquiry(body);
  if (Object.keys(errors).length) return Response.json({ errors }, { status: 422 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (limited(ip))
    return Response.json({ error: "Too many messages in a short time. Please try again in a few minutes." }, { status: 429 });

  const result = await deliver(data);
  if (result === "sent") return Response.json({ ok: true });
  if (result === "unconfigured") {
    console.error("Contact form is not configured: set RESEND_API_KEY or CONTACT_WEBHOOK_URL.");
    return Response.json({ error: "Online sending is not available right now." }, { status: 503 });
  }
  return Response.json({ error: "Your message could not be sent." }, { status: 502 });
}
