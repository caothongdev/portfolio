import { NextResponse } from "next/server";
import { auth } from "@/lib/auth.config";

/**
 * Returns the authenticated admin session, or null if the request is not
 * signed in as an admin. Every admin-only API route must call this.
 */
export async function getAdminSession() {
  const session = await auth();

  if (!session?.user || session.user.role !== "admin") {
    return null;
  }

  return session;
}

export function unauthorizedResponse() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
