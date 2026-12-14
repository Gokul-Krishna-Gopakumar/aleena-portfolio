import { Resend } from "resend";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const resend = new Resend(process.env.RESEND_API_KEY);
const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(3, "60 s"),
  prefix: "contact-form",
});

export async function POST(request) {
  try {
    const forwarded = request.headers.get("x-forwarded-for") || "unknown";
    const ip = forwarded.split(",")[0].trim();

    const { success } = await ratelimit.limit(ip);
    if (!success) {
      return Response.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 },
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return Response.json({ error: "Invalid request" }, { status: 400 });
    }

    const { name, email, message, company } = body;

    // Honeypot: real users never fill this in
    if (company) {
      return Response.json({ error: "Invalid submission" }, { status: 400 });
    }

    // Reject anything that isn't plain text
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof message !== "string"
    ) {
      return Response.json({ error: "Invalid submission" }, { status: 400 });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();

    if (!cleanName || !cleanEmail || !cleanMessage) {
      return Response.json(
        { error: "All fields are required" },
        { status: 400 },
      );
    }

    if (cleanName.length > 100) {
      return Response.json({ error: "Name is too long" }, { status: 400 });
    }
    if (cleanEmail.length > 254) {
      return Response.json({ error: "Email is too long" }, { status: 400 });
    }
    if (cleanMessage.length > 2000) {
      return Response.json({ error: "Message too long" }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return Response.json({ error: "Invalid email address" }, { status: 400 });
    }

    // Line breaks in a subject line are how header injection works
    const subjectName = cleanName.replace(/[\r\n]+/g, " ");

    //send email
    await resend.emails.send({
      from: "Portfolio contact <onboarding@resend.dev>",
      to: process.env.CONTACT_TO_EMAIL,
      replyTo: cleanEmail,
      subject: `New message from ${subjectName}`,
      text: `From: ${cleanName}  (${cleanEmail})\n\n${cleanMessage}`,
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error("Contact form error:", error);
    return Response.json({ error: "Something went wrong" }, { status: 500 });
  }
}
