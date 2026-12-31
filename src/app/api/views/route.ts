import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");

    if (slug) {
      const row = await queryOne<{ count: number }>(
        "SELECT count FROM views WHERE blog_slug = $1",
        [slug]
      );

      return NextResponse.json({ count: row?.count ?? 0 });
    }

    // Return all view counts
    const rows = await query<{ blog_slug: string; count: number }>(
      "SELECT blog_slug, count FROM views"
    );

    const counts: Record<string, number> = {};
    for (const row of rows) {
      counts[row.blog_slug] = row.count;
    }

    return NextResponse.json({ counts });
  } catch (error) {
    console.error("View counter GET error:", error);
    return NextResponse.json({ count: 0 }, { status: 200 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const slug = body?.slug;

    if (!slug || typeof slug !== "string" || slug.length > 500) {
      return NextResponse.json({ error: "Invalid slug" }, { status: 400 });
    }

    const row = await queryOne<{ count: number }>(
      "SELECT increment_view_count($1) AS count",
      [slug]
    );

    return NextResponse.json({ count: row?.count ?? 1 });
  } catch (error) {
    console.error("View counter POST error:", error);
    return NextResponse.json({ count: 0 }, { status: 200 });
  }
}
