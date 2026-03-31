import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");

    const supabase = getSupabase();

    if (slug) {
      const { data, error } = await supabase
        .from("views")
        .select("count")
        .eq("blog_slug", slug)
        .single();

      if (error && error.code !== "PGRST116") {
        throw error;
      }

      return NextResponse.json({ count: data?.count ?? 0 });
    }

    // Return all view counts
    const { data, error } = await supabase
      .from("views")
      .select("blog_slug, count");

    if (error) throw error;

    const counts: Record<string, number> = {};
    for (const row of data ?? []) {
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
      return NextResponse.json(
        { error: "Invalid slug" },
        { status: 400 }
      );
    }

    const supabase = getSupabase();

    // Use the atomic increment function
    const { data, error } = await supabase.rpc("increment_view_count", {
      p_slug: slug,
    });

    if (error) {
      console.error("View increment RPC error:", error);
      // Fallback: try manual upsert
      const { data: upsertData, error: upsertError } = await supabase
        .from("views")
        .upsert(
          { blog_slug: slug, count: 1, updated_at: new Date().toISOString() },
          { onConflict: "blog_slug" }
        )
        .select("count")
        .single();

      if (upsertError) throw upsertError;
      return NextResponse.json({ count: upsertData?.count ?? 1 });
    }

    return NextResponse.json({ count: data ?? 1 });
  } catch (error) {
    console.error("View counter POST error:", error);
    return NextResponse.json({ count: 0 }, { status: 200 });
  }
}
