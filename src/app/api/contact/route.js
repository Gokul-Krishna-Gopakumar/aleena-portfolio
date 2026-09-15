import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

const submissions = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const windowMs = 60 * 1000; //= 1 minute
  const maxReq = 3;

  const record = submissions.get(ip) || { count: 0, start: now };

  if (now - record.start > windowMs) {
    submissions.set(ip, { count: 1, start: now });
    return false;
  }

  record.count += 1;
  submissions.set(ip, record);
  return record.count > maxReq;
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email, message, company } = body;

    // Honeypot check — "company" is a hidden field real users never fill in.
    // If it has a value, it's almost certainly a bot.
    if (company) {
      return Response.json({ error: "Invalid submission" }, { status: 400 });
    }

    if (!name || !email || !message) {
      return Response.json(
        { error: "All fields are required" },
        { status: 400 },
      );
    }

    if (message.length > 2000) {
      return Response.json({ error: "Message too long" }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return Response.json({ error: "Invalid email address" }, { status: 400 });
    }

    const ip = request.headers.get("x-forwarded-for") || "unknown";
    if (isRateLimited(ip)) {
      return Response.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 },
      );
    }

    //send email
    await resend.emails.send({
      from: "Portfolio contact <onboarding@resend.dev>",
      to: process.env.CONTACT_TO_EMAIL,
      replyTo: email,
      subject: `New message from ${name}`,
      text: `From: ${name}  (${email})\n\n${message}`,
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error("Contact form error:", error);
    return Response.json({ error: "Something went wrong" }, { status: 500 });
  }
}
