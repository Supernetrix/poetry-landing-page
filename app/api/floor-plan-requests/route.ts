import { defineQuery } from "next-sanity";
import { client } from "@/sanity/lib/client";

const LOOKUP = defineQuery(`*[_id == $id && _type == $collection][0]{name, "code": select(_type == "ecoProject" => code)}`);
const published = client.withConfig({ useCdn: false, perspective: "published" });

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
  if (Number(request.headers.get("content-length")) > 4096) return error("Request is too large.", 413);

  const raw = await request.text();
  if (raw.length > 4096) return error("Request is too large.", 413);
  const data = (() => { try { return JSON.parse(raw); } catch { return null; } })();
  if (!data || typeof data !== "object") return error("Invalid request.", 400);
  if (data.website) return error("Invalid request.", 400);
  const field = (key: string) => typeof data[key] === "string" ? data[key].trim() : "";
  const name = field("name");
  const email = field("email");
  const phone = field("phone");
  const projectId = field("projectId");
  const collection = field("collection");
  if (!name || name.length > 100 || /[\r\n]/.test(name) ||
    email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !/^[+\d() .-]{7,30}$/.test(phone) || phone.replace(/\D/g, "").length < 7) {
    return error("Enter a valid name, email address and phone number.", 400);
  }
  if (!/^[\w-][\w.-]{0,127}$/.test(projectId) || /^(drafts|versions)\./.test(projectId) ||
    !["project", "ecoProject"].includes(collection)) {
    return error("Select a valid project.", 400);
  }

  try {
    const project = await published.fetch<{ name: string; code?: string } | null>(
      LOOKUP, { id: projectId, collection }, { cache: "no-store" }
    );
    if (!project?.name) return error("This project could not be found.", 404);

    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.FLOOR_PLAN_FROM;
    const recipient = process.env.FLOOR_PLAN_TO;
    if (process.env.NODE_ENV === "development" && !process.env.FLOOR_PLAN_ALLOW_DEV_EMAIL) {
      return Response.json({ preview: true });
    }
    if (!apiKey || !from || !recipient) return error("Enquiries are temporarily unavailable. Please try again later.", 503);

    const result = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [recipient],
        reply_to: email,
        subject: `Floor plan enquiry: ${project.name.replace(/[\r\n]/g, " ")}`,
        text: [
          `Project: ${project.name}`,
          ...(project.code ? [`Project code: ${project.code}`] : []),
          `Portfolio: ${collection === "ecoProject" ? "Eco Homes" : "Projects"}`,
          `Name: ${name}`,
          `Email: ${email}`,
          `Phone: ${phone}`,
        ].join("\n"),
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!result.ok) return error("The enquiry could not be sent. Please try again.", 502);
    return Response.json({ ok: true });
  } catch {
    return error("The enquiry could not be sent. Please try again.", 502);
  }
}
