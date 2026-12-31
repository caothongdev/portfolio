import { NextRequest, NextResponse } from "next/server";
import { BookManager } from "@/lib/book-manager";
import { getAdminSession, unauthorizedResponse } from "@/lib/admin-auth";
import { bookSchema, bookUpdateSchema } from "@/lib/validations";
import type { BookFormData } from "@/types";

const bookManager = BookManager.getInstance();

function pickBookFields(
  data: Partial<BookFormData> & {
    rating?: number | null;
    reading_date?: string | null;
  }
): Record<string, unknown> {
  const result: Record<string, unknown> = {};

  if (data.title !== undefined) result.title = data.title;
  if (data.author !== undefined) result.author = data.author;
  if (data.cover_image !== undefined)
    result.cover_image = data.cover_image || null;
  if (data.summary !== undefined) result.summary = data.summary;
  if (data.content !== undefined) result.content = data.content;
  if (data.category !== undefined) result.category = data.category || null;
  if (data.tags !== undefined) result.tags = data.tags;
  if (data.rating !== undefined) {
    result.rating = data.rating && data.rating > 0 ? data.rating : null;
  }
  if (data.key_takeaways !== undefined)
    result.key_takeaways = data.key_takeaways;
  if (data.reading_date !== undefined) {
    result.reading_date = data.reading_date || null;
  }
  if (data.external_url !== undefined) {
    result.external_url = data.external_url || null;
  }
  if (data.published !== undefined) result.published = data.published;

  return result;
}

// GET /api/books - Public sees published books only; admins see everything
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");
    const category = searchParams.get("category");
    const tag = searchParams.get("tag");
    const search = searchParams.get("search");
    const publishedOnly = searchParams.get("published") === "true";

    const adminSession = await getAdminSession();
    const isAdmin = Boolean(adminSession);

    // Get single book by slug
    if (slug) {
      const book = await bookManager.getBookBySlug(slug);
      if (!book || (!isAdmin && !book.published)) {
        return NextResponse.json({ error: "Book not found" }, { status: 404 });
      }
      return NextResponse.json(book);
    }

    // Search books (published only)
    if (search) {
      const books = await bookManager.searchBooks(search);
      return NextResponse.json(books);
    }

    // Get books by category (published only)
    if (category) {
      const books = await bookManager.getBooksByCategory(category);
      return NextResponse.json(books);
    }

    // Get books by tag (published only)
    if (tag) {
      const books = await bookManager.getBooksByTag(tag);
      return NextResponse.json(books);
    }

    // Get all books
    const books = await bookManager.getBooks(!isAdmin || publishedOnly);
    return NextResponse.json(books);
  } catch (error) {
    console.error("Error in GET /api/books:", error);
    return NextResponse.json(
      { error: "Failed to fetch books" },
      { status: 500 }
    );
  }
}

// POST /api/books - Create a new book (admin only)
export async function POST(request: NextRequest) {
  const adminSession = await getAdminSession();
  if (!adminSession) return unauthorizedResponse();

  try {
    const body = await request.json();
    const parsed = bookSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid book data",
          issues: parsed.error.issues.map((issue) => issue.message),
        },
        { status: 400 }
      );
    }

    const fields = pickBookFields(parsed.data as Partial<BookFormData>);
    const book = await bookManager.createBook(
      fields as unknown as BookFormData
    );

    return NextResponse.json(book, { status: 201 });
  } catch (error) {
    console.error("Error in POST /api/books:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to create book",
      },
      { status: 500 }
    );
  }
}

// PUT /api/books?slug=... - Update a book (admin only)
export async function PUT(request: NextRequest) {
  const adminSession = await getAdminSession();
  if (!adminSession) return unauthorizedResponse();

  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");

    if (!slug) {
      return NextResponse.json(
        { error: "Book slug is required" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const parsed = bookUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid book data",
          issues: parsed.error.issues.map((issue) => issue.message),
        },
        { status: 400 }
      );
    }

    const fields = pickBookFields(parsed.data as Partial<BookFormData>);

    if (Object.keys(fields).length === 0) {
      return NextResponse.json(
        { error: "No fields to update" },
        { status: 400 }
      );
    }

    const book = await bookManager.updateBook(
      slug,
      fields as Partial<BookFormData>
    );

    if (!book) {
      return NextResponse.json({ error: "Book not found" }, { status: 404 });
    }

    return NextResponse.json(book);
  } catch (error) {
    console.error("Error in PUT /api/books:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to update book",
      },
      { status: 500 }
    );
  }
}

// DELETE /api/books?slug=... - Delete a book (admin only)
export async function DELETE(request: NextRequest) {
  const adminSession = await getAdminSession();
  if (!adminSession) return unauthorizedResponse();

  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");

    if (!slug) {
      return NextResponse.json(
        { error: "Book slug is required" },
        { status: 400 }
      );
    }

    const success = await bookManager.deleteBook(slug);

    if (!success) {
      return NextResponse.json(
        { error: "Failed to delete book" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error in DELETE /api/books:", error);
    return NextResponse.json(
      { error: "Failed to delete book" },
      { status: 500 }
    );
  }
}
