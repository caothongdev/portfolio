import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { query, queryOne } from "@/lib/db";
import { getAdminSession, unauthorizedResponse } from "@/lib/admin-auth";

const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1).max(100),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters")
    .max(100, "New password must be less than 100 characters")
    .regex(/[A-Z]/, "New password must contain at least one uppercase letter")
    .regex(/[a-z]/, "New password must contain at least one lowercase letter")
    .regex(/[0-9]/, "New password must contain at least one number"),
});

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return unauthorizedResponse();

  try {
    const body = await request.json();
    const parsed = passwordChangeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid password" },
        { status: 400 }
      );
    }

    const email = session.user?.email;
    if (!email) {
      return NextResponse.json(
        { error: "Admin account not found" },
        { status: 400 }
      );
    }

    const user = await queryOne<{ id: string; password_hash: string }>(
      "SELECT id, password_hash FROM users WHERE email = $1",
      [email.toLowerCase()]
    );

    if (!user) {
      return NextResponse.json(
        { error: "Admin account not found" },
        { status: 404 }
      );
    }

    const isValid = await bcrypt.compare(
      parsed.data.currentPassword,
      user.password_hash
    );

    if (!isValid) {
      return NextResponse.json(
        { error: "Current password is incorrect" },
        { status: 400 }
      );
    }

    const newHash = await bcrypt.hash(parsed.data.newPassword, 12);
    await query("UPDATE users SET password_hash = $1 WHERE id = $2", [
      newHash,
      user.id,
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error changing admin password:", error);
    return NextResponse.json(
      { error: "Failed to update password" },
      { status: 500 }
    );
  }
}
