import assert from "node:assert/strict";
import test from "node:test";
import { POST } from "../app/api/eco-enquiries/route";

test("Services enquiries go to Ayush and identify the Services page", async (t) => {
  const settings = { NODE_ENV: "production", RESEND_API_KEY: "test-key", FLOOR_PLAN_FROM: "test@example.com" };
  const previous = Object.fromEntries(Object.keys(settings).map((key) => [key, process.env[key]]));
  Object.assign(process.env, settings);
  t.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  const send = t.mock.method(globalThis, "fetch", async (_url: RequestInfo | URL, init?: RequestInit) => {
    const email = JSON.parse(String(init?.body));
    assert.deepEqual(email.to, ["ayush@poetryconstructions.com"]);
    assert.equal(email.subject, "Poetry Designs services enquiry");
    assert.equal(email.reply_to, "visitor@example.com");
    return new Response(null, { status: 200 });
  });

  const response = await POST(new Request("http://localhost/api/eco-enquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ source: "services", name: "Visitor", email: "visitor@example.com", phone: "+91 9876543210" }),
  }));

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  assert.equal(send.mock.callCount(), 1);
});
