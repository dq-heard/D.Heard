// Receives the contact form, checks Turnstile, and sends the message with Resend.

interface Env {
  RESEND_API_KEY: string; // secret
  TURNSTILE_SECRET_KEY: string; // secret
  DEPLOY_HOOK: string;
  TO_EMAIL: string;
  FROM_EMAIL: string; // must be on a domain verified in Resend
  ALLOWED_ORIGINS: string; // comma-separated
}

const LIMITS = { name: 100, email: 254, subject: 150, message: 5000 };

const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const clean = (v: unknown, max: number) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get("Origin") ?? "";
    const allowed = env.ALLOWED_ORIGINS.split(",").map((o) => o.trim());
    const cors: Record<string, string> = allowed.includes(origin)
      ? {
          "Access-Control-Allow-Origin": origin,
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          Vary: "Origin",
        }
      : {};

    const reply = (body: object, status = 200) =>
      new Response(JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json", ...cors },
      });

    if (request.method === "OPTIONS")
      return new Response(null, { status: 204, headers: cors });
    if (request.method !== "POST")
      return reply({ error: "Method not allowed" }, 405);
    if (!allowed.includes(origin)) return reply({ error: "Forbidden" }, 403);

    let data: Record<string, unknown>;
    try {
      data = await request.json();
    } catch {
      return reply({ error: "Invalid request" }, 400);
    }

    // Honeypot: bots fill it in. Say "ok" and send nothing.
    if (data.nickname) return reply({ ok: true });

    const name = clean(data.name, LIMITS.name);
    const email = clean(data.email, LIMITS.email);
    const subject = clean(data.subject, LIMITS.subject).replace(
      /[\r\n]+/g,
      " "
    );
    const service = clean(data.service, 40);
    const message = clean(data.message, LIMITS.message);

    if (
      !name ||
      !subject ||
      !message ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return reply({ error: "Missing or invalid fields" }, 400);
    }

    // Turnstile
    const token = clean(data["cf-turnstile-response"], 2048);
    const check = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: new URLSearchParams({
          secret: env.TURNSTILE_SECRET_KEY,
          response: token,
          remoteip: request.headers.get("CF-Connecting-IP") ?? "",
        }),
      }
    );
    const verdict = (await check.json()) as { success: boolean };
    if (!verdict.success) return reply({ error: "Verification failed" }, 400);

    // Resend
    const text = [
      `Name: ${name}`,
      `E-mail: ${email}`,
      ...(service ? [`Service: ${service}`] : []),
      "",
      message,
    ].join("\n");

    const html = `
        <p><strong>Name:</strong> ${escapeHtml(name)}<br>
        <strong>E-mail:</strong> ${escapeHtml(email)}
        ${service ? `<br><strong>Service:</strong> ${escapeHtml(service)}` : ""}</p>
        <p style="white-space:pre-wrap">${escapeHtml(message)}</p>`;

    const send = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.FROM_EMAIL,
        to: [env.TO_EMAIL],
        reply_to: email,
        subject: `[Portfolio] ${subject}`,
        text,
        html,
      }),
    });

    if (!send.ok) {
      console.error("Resend error", send.status, await send.text());
      return reply({ error: "Could not send" }, 502);
    }

    return reply({ ok: true });
  },
  async scheduled(_event: unknown, env: Env) {
    await fetch(env.DEPLOY_HOOK, { method: "POST" });
  },
};
