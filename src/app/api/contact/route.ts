import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { validateContactFields } from "@/lib/contact-validation";

type ContactPayload = {
  name?: unknown;
  email?: unknown;
  message?: unknown;
  companyFax?: unknown;
};

let cachedRatelimit: Ratelimit | null | undefined;

function getRatelimit(): Ratelimit | null {
  if (cachedRatelimit !== undefined) return cachedRatelimit;
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) {
    cachedRatelimit = null;
    return null;
  }
  const redis = new Redis({ url, token });
  cachedRatelimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, "10 m"),
    prefix: "portfolio:contact",
  });
  return cachedRatelimit;
}

function getClientIp(request: Request): string {
  const vercelForwarded = request.headers.get("x-vercel-forwarded-for");
  if (vercelForwarded) {
    const first = vercelForwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  return "anonymous";
}

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload. Please try again." },
      { status: 400 }
    );
  }

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return NextResponse.json(
      { error: "Invalid request payload. Please try again." },
      { status: 400 }
    );
  }

  const body = rawBody as ContactPayload;

  const honeypot = typeof body.companyFax === "string" ? body.companyFax.trim() : "";
  if (honeypot.length > 0) {
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  const fieldErrors = validateContactFields({ name, email, message });
  if (Object.keys(fieldErrors).length > 0) {
    return NextResponse.json(
      { error: "Please check the highlighted fields and try again.", fieldErrors },
      { status: 400 }
    );
  }

  const ratelimit = getRatelimit();
  if (ratelimit) {
    try {
      const { success } = await ratelimit.limit(getClientIp(request));
      if (!success) {
        return NextResponse.json(
          { error: "Too many messages sent recently. Please try again in a few minutes." },
          { status: 429 }
        );
      }
    } catch (error) {
      console.error("[api/contact] Upstash rate limit error:", error);
    }
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const toEmail = process.env.CONTACT_TO_EMAIL?.trim();
  const fromEmail =
    process.env.CONTACT_FROM_EMAIL?.trim() || "Portfolio Contact <onboarding@resend.dev>";

  if (!apiKey || !toEmail) {
    console.error("[api/contact] Missing RESEND_API_KEY or CONTACT_TO_EMAIL env var.");
    return NextResponse.json(
      {
        error:
          "Email delivery is not configured on this server yet. Please use the email button instead.",
      },
      { status: 503 }
    );
  }

  try {
    const resend = new Resend(apiKey);
    const safeName = sanitizeHeaderValue(name);
    const { error } = await resend.emails.send({
      from: fromEmail,
      to: toEmail,
      replyTo: email,
      subject: `Portfolio inquiry from ${safeName}`,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
    });

    if (error) {
      console.error("[api/contact] Resend API error:", error);
      return NextResponse.json(
        { error: "Could not send your message right now. Please try again or email directly." },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("[api/contact] Unexpected Resend error:", error);
    return NextResponse.json(
      { error: "Could not send your message right now. Please try again or email directly." },
      { status: 502 }
    );
  }
}