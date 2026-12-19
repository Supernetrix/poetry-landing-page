import { ENQUIRY_EMAIL } from "../../lib/enquiry-email";

function error(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (request.headers.get("sec-fetch-site") === "cross-site" ||
    (origin && origin !== `https://${host}` && origin !== `http://${host}` && origin !== new URL(request.url).origin)) {
    return error("Invalid request origin.", 403);
  }
  if (!request.headers.get("content-type")?.startsWith("application/json")) return error("Invalid request.", 415);
  if (Number(request.headers.get("content-length")) > 8192) return error("Request is too large.", 413);

  const raw = await request.text();
  if (raw.length > 8192) return error("Request is too large.", 413);
  const data = (() => { try { return JSON.parse(raw); } catch { return null; } })();
  if (!data || typeof data !== "object" || Array.isArray(data) || data.website) return error("Invalid request.", 400);

  const field = (key: string) => typeof data[key] === "string" ? data[key].trim() : "";
  const name = field("name");
  const email = field("email");
  const phone = field("phone");
  const message = field("message");
  if (!name || name.length > 100 || /[\r\n]/.test(name) ||
    email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !/^[+\d() .-]{7,30}$/.test(phone) || phone.replace(/\D/g, "").length < 7) {
    return error("Enter a valid name, email address and phone number.", 400);
  }
  if (message.length > 1000) return error("Keep the message to 1,000 characters or fewer.", 400);

  if (process.env.NODE_ENV === "development") return Response.json({ preview: true });
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.FLOOR_PLAN_FROM;
  if (!apiKey || !from) return error("Enquiries are temporarily unavailable. Please try again later.", 503);

  try {
    const result = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [ENQUIRY_EMAIL],
        reply_to: email,
        subject: data.source === "services" ? "Poetry Designs services enquiry" : data.source === "homepage" || data.source === "footer" ? "Poetry Designs website enquiry" : "Eco Homes enquiry",
        text: [`Name: ${name}`, `Email: ${email}`, `Phone: ${phone}`, ...(message ? ["", message] : [])].join("\n"),
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!result.ok) return error("The enquiry could not be sent. Please try again.", 502);
    return Response.json({ ok: true });
  } catch {
    return error("The enquiry could not be sent. Please try again.", 502);
  }
}
