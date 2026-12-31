import { NextRequest, NextResponse } from "next/server";
import { BLOG_COLUMNS, query, queryOne } from "@/lib/db";
import { getAdminSession, unauthorizedResponse } from "@/lib/admin-auth";
import { blogPostSchema, blogPostUpdateSchema } from "@/lib/validations";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\u0111/g, "d")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 200);
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "23505"
  );
}

// GET /api/blogs - List blogs (published only for the public, all for admins)
// GET /api/blogs?slug=... - Get a single blog by slug
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");
    const publishedOnly = searchParams.get("published") === "true";
    const status = searchParams.get("status");

    const adminSession = await getAdminSession();
    const isAdmin = Boolean(adminSession);

    if (slug) {
      const blog = await queryOne<Record<string, unknown> & { status: string }>(
        `SELECT ${BLOG_COLUMNS} FROM blogs WHERE slug = $1`,
        [slug]
      );

      if (!blog || (!isAdmin && blog.status !== "published")) {
        return NextResponse.json({ error: "Blog not found" }, { status: 404 });
      }

      return NextResponse.json(blog);
    }

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (!isAdmin || publishedOnly) {
      conditions.push("status = 'published'");
    } else if (status === "draft" || status === "published") {
      params.push(status);
      conditions.push(`status = $${params.length}`);
    }

    const where =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const blogs = await query(
      `SELECT ${BLOG_COLUMNS} FROM blogs ${where} ORDER BY created_at DESC`,
      params
    );

    return NextResponse.json(blogs);
  } catch (error) {
    console.error("Error in GET /api/blogs:", error);
    return NextResponse.json(
      { error: "Failed to fetch blogs" },
      { status: 500 }
    );
  }
}

// POST /api/blogs - Create a blog (admin only)
export async function POST(request: NextRequest) {
  const adminSession = await getAdminSession();
  if (!adminSession) return unauthorizedResponse();

  try {
    const body = await request.json();
    const parsed = blogPostSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid blog data",
          issues: parsed.error.issues.map((issue) => issue.message),
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const slug = data.slug || slugify(data.title);

    if (!slug) {
      return NextResponse.json(
        { error: "Could not generate a valid slug" },
        { status: 400 }
      );
    }

    const existing = await queryOne<{ id: string }>(
      "SELECT id FROM blogs WHERE slug = $1",
      [slug]
    );

    if (existing) {
      return NextResponse.json(
        { error: "A blog with this slug already exists" },
        { status: 409 }
      );
    }

    const created = await queryOne<Record<string, unknown>>(
      `INSERT INTO blogs (
         title, slug, description, content, image, image_alt,
         tags, category, status, reading_time, date
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING ${BLOG_COLUMNS}`,
      [
        data.title,
        slug,
        data.description,
        data.content,
        data.image || null,
        data.image_alt || null,
        data.tags ?? [],
        data.category || null,
        data.status ?? "draft",
        data.reading_time ?? 5,
        data.date,
      ]
    );

    if (!created) throw new Error("Failed to create blog");

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return NextResponse.json(
        { error: "A blog with this slug already exists" },
        { status: 409 }
      );
    }
    console.error("Error in POST /api/blogs:", error);
    return NextResponse.json(
      { error: "Failed to create blog" },
      { status: 500 }
    );
  }
}

// PUT /api/blogs?slug=... - Update a blog (admin only)
export async function PUT(request: NextRequest) {
  const adminSession = await getAdminSession();
  if (!adminSession) return unauthorizedResponse();

  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");

    if (!slug) {
      return NextResponse.json(
        { error: "Blog slug is required" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const parsed = blogPostUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid blog data",
          issues: parsed.error.issues.map((issue) => issue.message),
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const update: Record<string, unknown> = {};

    if (data.title !== undefined) update.title = data.title;
    if (data.description !== undefined) update.description = data.description;
    if (data.content !== undefined) update.content = data.content;
    if (data.image !== undefined) update.image = data.image || null;
    if (data.image_alt !== undefined) update.image_alt = data.image_alt || null;
    if (data.tags !== undefined) update.tags = data.tags;
    if (data.category !== undefined) update.category = data.category || null;
    if (data.status !== undefined) update.status = data.status;
    if (data.reading_time !== undefined)
      update.reading_time = data.reading_time;
    if (data.date !== undefined) update.date = data.date;

    const keys = Object.keys(update);
    if (keys.length === 0) {
      return NextResponse.json(
        { error: "No fields to update" },
        { status: 400 }
      );
    }

    const values = Object.values(update);
    const assignments = keys.map((key, index) => `${key} = $${index + 1}`);
    values.push(slug);

    const updated = await queryOne<Record<string, unknown>>(
      `UPDATE blogs
       SET ${assignments.join(", ")}
       WHERE slug = $${values.length}
       RETURNING ${BLOG_COLUMNS}`,
      values
    );

    if (!updated) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error in PUT /api/blogs:", error);
    return NextResponse.json(
      { error: "Failed to update blog" },
      { status: 500 }
    );
  }
}

// DELETE /api/blogs?slug=... - Delete a blog (admin only)
export async function DELETE(request: NextRequest) {
  const adminSession = await getAdminSession();
  if (!adminSession) return unauthorizedResponse();

  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");

    if (!slug) {
      return NextResponse.json(
        { error: "Blog slug is required" },
        { status: 400 }
      );
    }

    const deleted = await queryOne<{ id: string }>(
      "DELETE FROM blogs WHERE slug = $1 RETURNING id",
      [slug]
    );

    if (!deleted) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error in DELETE /api/blogs:", error);
    return NextResponse.json(
      { error: "Failed to delete blog" },
      { status: 500 }
    );
  }
}
