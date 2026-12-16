import { NextResponse, type NextRequest } from "next/server";
import { rateLimitMiddleware } from "@/lib/rateLimit";
import { saveRegistration } from "@/lib/festivalSheet.server";
import { registrationSchema } from "@/app/festival-of-jesus-reign/registration";
import { FESTIVAL } from "@/app/festival-of-jesus-reign/eventInfo";

/** Saves a festival attendance / free bus registration to the team's sheet. */
export async function POST(req: NextRequest) {
  // "public" rather than "strict": when registration is announced in a
  // service, many people share one address (church Wi-Fi, mobile networks).
  const limited = await rateLimitMiddleware(req, "public");
  if (limited) return limited;

  if (Date.now() > new Date(FESTIVAL.endsAt).getTime()) {
    return NextResponse.json(
      { error: "Registration has closed." },
      { status: 410 },
    );
  }

  const body: unknown = await req.json().catch(() => null);

  // A field people never see: only bots fill it in. Say nothing, save nothing.
  if (body && typeof body === "object" && "website" in body && body.website) {
    return NextResponse.json({ ok: true });
  }

  const parsed = registrationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your answers and try again." },
      { status: 400 },
    );
  }

  try {
    await saveRegistration(parsed.data);
    return NextResponse.json({ ok: true });
  } catch (error) {
    // The message only: never the person's details.
    console.error(
      "Festival registration not saved:",
      error instanceof Error ? error.message : error,
    );
    return NextResponse.json(
      { error: "We couldn't save your registration." },
      { status: 503 },
    );
  }
}
