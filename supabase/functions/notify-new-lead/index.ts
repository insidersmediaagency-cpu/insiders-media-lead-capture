const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_mail/gmail/v1";
const NOTIFY_TO = "insidersmedia.agency@gmail.com";

interface LeadPayload {
  full_name?: string;
  email?: string;
  company_name?: string;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function b64url(input: string): string {
  // UTF-8 safe base64url
  const bytes = new TextEncoder().encode(input);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function buildRawEmail(to: string, subject: string, html: string, text: string): string {
  const boundary = `b_${crypto.randomUUID().replace(/-/g, "")}`;
  const message = [
    `To: ${to}`,
    `Subject: =?UTF-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: 7bit",
    "",
    text,
    "",
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    "Content-Transfer-Encoding: 7bit",
    "",
    html,
    "",
    `--${boundary}--`,
    "",
  ].join("\r\n");
  return b64url(message);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");
    const GOOGLE_MAIL_API_KEY = Deno.env.get("GOOGLE_MAIL_API_KEY");
    if (!GOOGLE_MAIL_API_KEY) throw new Error("GOOGLE_MAIL_API_KEY is not configured");

    const body = (await req.json()) as LeadPayload;
    const fullName = (body.full_name ?? "").toString().slice(0, 200);
    const email = (body.email ?? "").toString().slice(0, 200);
    const company = (body.company_name ?? "").toString().slice(0, 200);

    if (!fullName || !email) {
      return new Response(JSON.stringify({ error: "Missing full_name or email" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const subject = `🔥 New Lead: ${fullName}${company ? ` (${company})` : ""}`;
    const submittedAt = new Date().toLocaleString("en-US", {
      timeZone: "UTC",
      dateStyle: "medium",
      timeStyle: "short",
    });

    const text = [
      "New lead from Insiders Media landing page",
      "",
      `Name:    ${fullName}`,
      `Email:   ${email}`,
      `Company: ${company || "—"}`,
      `When:    ${submittedAt} UTC`,
    ].join("\n");

    const html = `
<!doctype html>
<html><body style="font-family:-apple-system,Segoe UI,Roboto,sans-serif;background:#f5f5f7;padding:24px;color:#0a0a0a;">
  <div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:14px;padding:28px;border:1px solid #e5e5e5;">
    <div style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#9B59B6;font-weight:600;">Insiders Media</div>
    <h1 style="font-size:20px;margin:6px 0 18px;">New lead just came in 🎉</h1>
    <table style="width:100%;border-collapse:collapse;font-size:14px;">
      <tr><td style="padding:8px 0;color:#666;width:90px;">Name</td><td style="padding:8px 0;font-weight:600;">${escapeHtml(fullName)}</td></tr>
      <tr><td style="padding:8px 0;color:#666;">Email</td><td style="padding:8px 0;"><a href="mailto:${escapeHtml(email)}" style="color:#4FC3F7;text-decoration:none;">${escapeHtml(email)}</a></td></tr>
      <tr><td style="padding:8px 0;color:#666;">Company</td><td style="padding:8px 0;">${escapeHtml(company || "—")}</td></tr>
      <tr><td style="padding:8px 0;color:#666;">When</td><td style="padding:8px 0;color:#666;">${escapeHtml(submittedAt)} UTC</td></tr>
    </table>
    <p style="font-size:12px;color:#999;margin-top:24px;">Reply directly to this email to reach the lead, or open the admin panel to see all entries.</p>
  </div>
</body></html>`.trim();

    const raw = buildRawEmail(NOTIFY_TO, subject, html, text);

    const res = await fetch(`${GATEWAY_URL}/users/me/messages/send`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "X-Connection-Api-Key": GOOGLE_MAIL_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ raw }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      throw new Error(`Gmail send failed [${res.status}]: ${errBody}`);
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("notify-new-lead error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ success: false, error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
