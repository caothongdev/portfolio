import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/lib/db";
import { z } from "zod";

// Validation schema
const subscribeSchema = z.object({
  email: z.string().email("Invalid email address"),
});

// POST - Subscribe to newsletter
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const result = subscribeSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid email address" },
        { status: 400 }
      );
    }

    const { email } = result.data;
    const normalizedEmail = email.toLowerCase();

    // Check if already subscribed
    const existing = await queryOne<{ id: string; status: string }>(
      "SELECT id, status FROM newsletter_subscribers WHERE email = $1",
      [normalizedEmail]
    );

    if (existing) {
      // If unsubscribed before, reactivate
      if (existing.status === "unsubscribed") {
        await query(
          `UPDATE newsletter_subscribers
           SET status = 'active', unsubscribed_at = NULL, subscribed_at = NOW()
           WHERE id = $1`,
          [existing.id]
        );

        return NextResponse.json(
          { message: "Welcome back! You've been resubscribed." },
          { status: 200 }
        );
      }

      return NextResponse.json(
        { message: "You're already subscribed!" },
        { status: 200 }
      );
    }

    // Insert new subscriber
    await query(
      `INSERT INTO newsletter_subscribers (email, status, source)
       VALUES ($1, 'active', 'website')`,
      [normalizedEmail]
    );

    // TODO: Optional - Send welcome email via Resend (free tier)
    // await sendWelcomeEmail(email);

    return NextResponse.json(
      { message: "Successfully subscribed! 🎉" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Newsletter subscription error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}

// GET - Get subscriber count (public stat)
export async function GET() {
  try {
    const row = await queryOne<{ count: number }>(
      "SELECT COUNT(*)::int AS count FROM newsletter_subscribers WHERE status = 'active'"
    );

    return NextResponse.json({ count: row?.count ?? 0 }, { status: 200 });
  } catch {
    return NextResponse.json({ count: 0 }, { status: 200 });
  }
}
