import { NextResponse, NextRequest } from "next/server";
import { z } from "zod";
import { rateLimitMiddleware } from "@/lib/rateLimit";
import { verifyTurnstileToken } from "@/lib/turnstile";
import {
  churchMailbox,
  createTransporter,
  escapeHtml,
} from "@/lib/mailer.server";

/** What the form's subject choices are called in the email. */
const SUBJECTS: Record<string, string> = {
  general: "General Inquiry",
  prayer: "Prayer Request",
  testimony: "Testimony",
  ministry: "Join a House Fellowship",
  counseling: "Counseling",
};

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be under 100 characters")
    .regex(/^[\p{L}\p{M} .'’-]+$/u, "Name contains invalid characters"),
  email: z.string().trim().email("Invalid email address").max(254),
  subject: z
    .string()
    .min(3, "Subject must be at least 3 characters")
    .max(200, "Subject must be under 200 characters"),
  message: z
    .string()
    .min(10, "Message must be at least 10 characters")
    .max(5000, "Message must be under 5000 characters"),
  turnstileToken: z.string().optional(),
});

/** Emails the message to the church; replying to it answers the sender. */
async function sendToChurch(
  churchEmail: string,
  data: z.infer<typeof contactSchema>,
): Promise<void> {
  const subject = (SUBJECTS[data.subject] ?? data.subject).replace(
    /[\r\n]+/g,
    " ",
  );
  const row = (label: string, value: string) =>
    `<p style="margin: 0 0 8px;"><strong>${label}:</strong> ${escapeHtml(value)}</p>`;

  await createTransporter().sendMail({
    from: { name: "NLWC Ikorodu Website", address: churchEmail },
    to: churchEmail,
    replyTo: { name: data.name, address: data.email },
    subject: `Website message: ${subject} from ${data.name}`,
    text: `Name: ${data.name}\nEmail: ${data.email}\nSubject: ${subject}\n\n${data.message}`,
    html: `
      <div style="font-family: 'Segoe UI', Tahoma, sans-serif; max-width: 600px; color: #333; font-size: 15px; line-height: 1.6;">
        <h1 style="margin: 0 0 16px; font-size: 20px; color: #c2560a;">New message from the website</h1>
        ${row("Name", data.name)}
        ${row("Email", data.email)}
        ${row("Subject", subject)}
        <p style="margin: 16px 0 0; padding: 16px; background: #fafafa; border-left: 4px solid #FF7C18; white-space: pre-wrap;">${escapeHtml(data.message)}</p>
        <p style="margin: 16px 0 0; color: #777; font-size: 13px;">Reply to this email to answer ${escapeHtml(data.name)}.</p>
      </div>
    `,
  });
}

export async function POST(req: NextRequest) {
  const rateLimitError = await rateLimitMiddleware(req, "strict");
  if (rateLimitError) {
    return rateLimitError;
  }

  try {
    const body = await req.json();

    const validation = contactSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: validation.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        },
        { status: 400 },
      );
    }

    const { turnstileToken } = validation.data;

    if (process.env.TURNSTILE_SECRET_KEY) {
      if (!turnstileToken) {
        return NextResponse.json(
          { error: "Verification required. Please complete the CAPTCHA." },
          { status: 400 },
        );
      }

      const isValid = await verifyTurnstileToken(turnstileToken);
      if (!isValid) {
        return NextResponse.json(
          { error: "Verification failed. Please try again." },
          { status: 400 },
        );
      }
    }

    // Only say "sent" once the mail server has accepted it.
    const churchEmail = churchMailbox();
    try {
      if (!churchEmail) throw new Error("the church mailbox isn't configured");
      await sendToChurch(churchEmail, validation.data);
    } catch (error) {
      // The reason only: never the person's details.
      console.error(
        "Contact message not sent:",
        error instanceof Error ? error.message : error,
      );
      return NextResponse.json(
        {
          error:
            "We couldn't send your message. Please try again, or reach us by phone or WhatsApp.",
        },
        { status: 503 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Thank you for your message. We will get back to you soon.",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error processing contact form:", error);
    return NextResponse.json(
      { error: "Failed to process your message. Please try again later." },
      { status: 500 },
    );
  }
}
