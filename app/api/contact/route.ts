import { NextResponse } from "next/server";
import { Resend } from "resend";

const TO_EMAIL = "hey.komaldesign@gmail.com";
const DEFAULT_FROM = "Komal Design <onboarding@resend.dev>";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function asTrimmedString(value: unknown, maxLength = 2000): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Email service is not configured. Add RESEND_API_KEY to .env.local." },
      { status: 500 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const name = asTrimmedString(body.name, 200);
  const email = asTrimmedString(body.email, 320);
  const website = asTrimmedString(body.website, 500);
  const projectType = asTrimmedString(body.projectType, 100);
  const timing = asTrimmedString(body.timing, 100);
  const message = asTrimmedString(body.message, 5000);

  if (!name || !email) {
    return NextResponse.json(
      { error: "Name and email address are required." },
      { status: 400 },
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Please provide a valid email address." },
      { status: 400 },
    );
  }

  const text = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Current website: ${website || "-"}`,
    `Project type: ${projectType || "-"}`,
    `Timing: ${timing || "-"}`,
    "",
    "Message:",
    message || "-",
  ].join("\n");

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #111; line-height: 1.6; max-width: 600px;">
      <h2 style="margin: 0 0 16px;">New project brief from ${escapeHtml(name)}</h2>
      <table style="border-collapse: collapse; width: 100%; margin-bottom: 20px;">
        <tr><td style="padding: 6px 12px 6px 0; color: #555; width: 140px;"><strong>Name</strong></td><td style="padding: 6px 0;">${escapeHtml(name)}</td></tr>
        <tr><td style="padding: 6px 12px 6px 0; color: #555;"><strong>Email</strong></td><td style="padding: 6px 0;"><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></td></tr>
        <tr><td style="padding: 6px 12px 6px 0; color: #555;"><strong>Website</strong></td><td style="padding: 6px 0;">${escapeHtml(website || "-")}</td></tr>
        <tr><td style="padding: 6px 12px 6px 0; color: #555;"><strong>Project type</strong></td><td style="padding: 6px 0;">${escapeHtml(projectType || "-")}</td></tr>
        <tr><td style="padding: 6px 12px 6px 0; color: #555;"><strong>Timing</strong></td><td style="padding: 6px 0;">${escapeHtml(timing || "-")}</td></tr>
      </table>
      <div style="padding-top: 12px; border-top: 1px solid #e5e5e5;">
        <p style="margin: 0 0 6px; color: #555;"><strong>Message</strong></p>
        <p style="margin: 0; white-space: pre-wrap;">${escapeHtml(message || "-")}</p>
      </div>
    </div>
  `.trim();

  const resend = new Resend(apiKey);
  const from = process.env.RESEND_FROM_EMAIL || DEFAULT_FROM;

  const { data, error } = await resend.emails.send({
    from,
    to: [TO_EMAIL],
    replyTo: email,
    subject: `New project brief from ${name}`,
    text,
    html,
  });

  if (error) {
    return NextResponse.json(
      { error: error.message || "Failed to send email." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true, id: data?.id });
}
