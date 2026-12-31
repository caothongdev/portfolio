import { BOOK_COLUMNS, query, queryOne } from "./db";
import type { Book, BookFormData } from "@/types";

const BOOK_FIELDS = [
  "title",
  "author",
  "cover_image",
  "summary",
  "content",
  "category",
  "tags",
  "rating",
  "key_takeaways",
  "reading_date",
  "external_url",
  "published",
] as const;

type BookField = (typeof BOOK_FIELDS)[number];

function pickBookFields(
  data: Partial<BookFormData>
): Partial<Record<BookField, unknown>> & { slug?: string } {
  const result: Partial<Record<BookField, unknown>> & { slug?: string } = {};

  for (const field of BOOK_FIELDS) {
    if (data[field] !== undefined) {
      result[field] = data[field];
    }
  }

  return result;
}

export class BookManager {
  private static instance: BookManager;

  static getInstance(): BookManager {
    if (!this.instance) {
      this.instance = new BookManager();
    }
    return this.instance;
  }

  // Get all books (with optional filter for published only)
  async getBooks(publishedOnly: boolean = false): Promise<Book[]> {
    try {
      const sql = publishedOnly
        ? `SELECT ${BOOK_COLUMNS} FROM books WHERE published = true ORDER BY created_at DESC`
        : `SELECT ${BOOK_COLUMNS} FROM books ORDER BY created_at DESC`;

      return await query<Book>(sql);
    } catch (error) {
      console.error("Error fetching books:", error);
      return [];
    }
  }

  // Get a single book by slug
  async getBookBySlug(slug: string): Promise<Book | null> {
    try {
      return await queryOne<Book>(
        `SELECT ${BOOK_COLUMNS} FROM books WHERE slug = $1`,
        [slug]
      );
    } catch (error) {
      console.error("Error fetching book:", error);
      return null;
    }
  }

  // Get books by category
  async getBooksByCategory(category: string): Promise<Book[]> {
    try {
      return await query<Book>(
        `SELECT ${BOOK_COLUMNS}
         FROM books
         WHERE category = $1 AND published = true
         ORDER BY created_at DESC`,
        [category]
      );
    } catch (error) {
      console.error("Error fetching books by category:", error);
      return [];
    }
  }

  // Get books by tag
  async getBooksByTag(tag: string): Promise<Book[]> {
    try {
      return await query<Book>(
        `SELECT ${BOOK_COLUMNS}
         FROM books
         WHERE $1 = ANY(tags) AND published = true
         ORDER BY created_at DESC`,
        [tag]
      );
    } catch (error) {
      console.error("Error fetching books by tag:", error);
      return [];
    }
  }

  // Create a new book
  async createBook(bookData: BookFormData): Promise<Book | null> {
    try {
      // Generate slug from title
      const slug = this.generateSlug(bookData.title);

      // Check if slug already exists
      const existing = await this.getBookBySlug(slug);
      if (existing) {
        throw new Error("A book with this title already exists!");
      }

      const fields = pickBookFields(bookData);
      const columns = ["slug", ...Object.keys(fields)];
      const values = [slug, ...Object.values(fields)];
      const placeholders = values.map((_, index) => `$${index + 1}`);

      const created = await queryOne<Book>(
        `INSERT INTO books (${columns.join(", ")})
         VALUES (${placeholders.join(", ")})
         RETURNING ${BOOK_COLUMNS}`,
        values
      );

      if (!created) throw new Error("Failed to create book");
      return created;
    } catch (error) {
      console.error("Error creating book:", error);
      throw error;
    }
  }

  // Update an existing book
  async updateBook(
    slug: string,
    bookData: Partial<BookFormData>
  ): Promise<Book | null> {
    try {
      const fields = pickBookFields(bookData);

      // If title is being updated, generate new slug
      if (bookData.title) {
        const newSlug = this.generateSlug(bookData.title);
        if (newSlug !== slug) {
          // Check if new slug already exists
          const existing = await this.getBookBySlug(newSlug);
          if (existing) {
            throw new Error("A book with this title already exists!");
          }
          fields.slug = newSlug;
        }
      }

      const keys = Object.keys(fields);
      if (keys.length === 0) {
        return this.getBookBySlug(slug);
      }

      const values = Object.values(fields);
      const assignments = keys.map((key, index) => `${key} = $${index + 1}`);
      values.push(slug);

      return await queryOne<Book>(
        `UPDATE books
         SET ${assignments.join(", ")}
         WHERE slug = $${values.length}
         RETURNING ${BOOK_COLUMNS}`,
        values
      );
    } catch (error) {
      console.error("Error updating book:", error);
      throw error;
    }
  }

  // Delete a book
  async deleteBook(slug: string): Promise<boolean> {
    try {
      await query("DELETE FROM books WHERE slug = $1", [slug]);
      return true;
    } catch (error) {
      console.error("Error deleting book:", error);
      return false;
    }
  }

  // Search books
  async searchBooks(queryText: string): Promise<Book[]> {
    try {
      const pattern = `%${queryText}%`;
      return await query<Book>(
        `SELECT ${BOOK_COLUMNS}
         FROM books
         WHERE published = true
           AND (title ILIKE $1 OR author ILIKE $1 OR summary ILIKE $1)
         ORDER BY created_at DESC`,
        [pattern]
      );
    } catch (error) {
      console.error("Error searching books:", error);
      return [];
    }
  }

  // Get all unique categories
  async getCategories(): Promise<string[]> {
    try {
      const rows = await query<{ category: string }>(
        `SELECT DISTINCT category
         FROM books
         WHERE category IS NOT NULL AND category <> ''
         ORDER BY category`
      );

      return rows.map((row) => row.category);
    } catch (error) {
      console.error("Error fetching categories:", error);
      return [];
    }
  }

  // Get all unique tags
  async getTags(): Promise<string[]> {
    try {
      const rows = await query<{ tag: string }>(
        `SELECT DISTINCT tag
         FROM books, LATERAL unnest(COALESCE(tags, '{}'::text[])) AS tag
         ORDER BY tag`
      );

      return rows.map((row) => row.tag);
    } catch (error) {
      console.error("Error fetching tags:", error);
      return [];
    }
  }

  // Toggle publish status
  async togglePublish(slug: string): Promise<Book | null> {
    try {
      return await queryOne<Book>(
        `UPDATE books
         SET published = NOT COALESCE(published, false)
         WHERE slug = $1
         RETURNING ${BOOK_COLUMNS}`,
        [slug]
      );
    } catch (error) {
      console.error("Error toggling publish status:", error);
      return null;
    }
  }

  // Helper function to generate URL-friendly slug
  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .normalize("NFD") // Normalize Vietnamese characters
      .replace(/[\u0300-\u036f]/g, "") // Remove diacritics
      .replace(/\u0111/g, "d")
      .replace(/[^a-z0-9\s-]/g, "") // Remove special characters
      .trim()
      .replace(/\s+/g, "-") // Replace spaces with hyphens
      .replace(/-+/g, "-"); // Replace multiple hyphens with single hyphen
  }
}
