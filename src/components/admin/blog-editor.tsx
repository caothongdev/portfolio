"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, Clock, FileText, Save, Tag } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ImageUpload } from "@/components/ui/image-upload";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { logActivity } from "@/lib/activity-logger";
import type { BlogPost } from "@/types/blog";

interface BlogEditorProps {
  initial?: BlogPost;
}

interface FormState {
  title: string;
  slug: string;
  description: string;
  content: string;
  image: string;
  imageAlt: string;
  tags: string;
  category: string;
  status: "draft" | "published";
  readingTime: string;
  date: string;
}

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

function createInitialState(initial?: BlogPost): FormState {
  if (initial) {
    return {
      title: initial.title,
      slug: initial.slug,
      description: initial.description,
      content: initial.content,
      image: initial.image || "",
      imageAlt: initial.image_alt || "",
      tags: (initial.tags || []).join(", "),
      category: initial.category || "",
      status: initial.status,
      readingTime: String(initial.reading_time || 5),
      date: initial.date || "",
    };
  }

  return {
    title: "",
    slug: "",
    description: "",
    content: "",
    image: "",
    imageAlt: "",
    tags: "",
    category: "",
    status: "draft",
    readingTime: "5",
    date: new Date().toISOString().slice(0, 10),
  };
}

export function BlogEditor({ initial }: BlogEditorProps) {
  const router = useRouter();
  const isEdit = Boolean(initial);
  const [form, setForm] = useState<FormState>(() =>
    createInitialState(initial)
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const updateField = <K extends keyof FormState>(
    key: K,
    value: FormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: "" }));
    }
  };

  const handleTitleChange = (value: string) => {
    setForm((prev) => {
      const shouldSyncSlug =
        !isEdit && (!prev.slug || prev.slug === slugify(prev.title));
      return {
        ...prev,
        title: value,
        slug: shouldSyncSlug ? slugify(value) : prev.slug,
      };
    });
    if (errors.title) {
      setErrors((prev) => ({ ...prev, title: "" }));
    }
  };

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};

    if (!form.title.trim()) nextErrors.title = "Title is required";

    if (!isEdit && form.slug.trim() && !/^[a-z0-9-]+$/.test(form.slug.trim())) {
      nextErrors.slug =
        "Slug can only contain lowercase letters, numbers, and hyphens";
    }

    if (!form.description.trim()) {
      nextErrors.description = "Description is required";
    } else if (form.description.trim().length < 10) {
      nextErrors.description = "Description must be at least 10 characters";
    }

    if (!form.content.trim()) nextErrors.content = "Content is required";

    if (!form.date.trim()) nextErrors.date = "Date is required";

    const minutes = Number(form.readingTime);
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 120) {
      nextErrors.readingTime = "Reading time must be between 1 and 120 minutes";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    setIsSaving(true);

    try {
      const payload = {
        title: form.title.trim(),
        ...(isEdit ? {} : { slug: form.slug.trim() || undefined }),
        description: form.description.trim(),
        content: form.content,
        image: form.image || null,
        image_alt: form.imageAlt || null,
        tags: form.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        category: form.category.trim() || null,
        status: form.status,
        reading_time: Number(form.readingTime),
        date: form.date.trim(),
      };

      const url = isEdit
        ? `/api/blogs?slug=${encodeURIComponent(initial!.slug)}`
        : "/api/blogs";

      const response = await fetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const details = Array.isArray(data.issues)
          ? `: ${data.issues.join(", ")}`
          : "";
        throw new Error(`${data.error || "Failed to save blog"}${details}`);
      }

      if (isEdit) {
        logActivity.blogUpdated(form.title.trim());
        toast.success("Blog updated");
      } else {
        logActivity.blogCreated(form.title.trim());
        toast.success("Blog created");
      }

      router.push("/admin/blogs");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to save blog"
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/blogs">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </Link>

        <div>
          <h1 className="text-3xl font-bold">
            {isEdit ? "Edit blog" : "Create new blog"}
          </h1>
          <p className="text-muted-foreground">
            {isEdit
              ? "Update the blog post content and metadata"
              : "Write a new blog post and publish it to your site"}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Basic info
            </CardTitle>
            <CardDescription>
              Title, URL slug, and short description
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div>
              <label htmlFor="blog-title" className="text-sm font-medium">
                Title *
              </label>
              <input
                id="blog-title"
                type="text"
                value={form.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className={`w-full px-3 py-2 mt-1 border rounded-md bg-background ${
                  errors.title ? "border-red-500" : ""
                }`}
                placeholder="How I built my portfolio"
              />
              {errors.title && (
                <p className="text-red-500 text-xs mt-1">{errors.title}</p>
              )}
            </div>

            <div>
              <label htmlFor="blog-slug" className="text-sm font-medium">
                Slug
              </label>
              <input
                id="blog-slug"
                type="text"
                value={form.slug}
                onChange={(e) => updateField("slug", e.target.value)}
                disabled={isEdit}
                className={`w-full px-3 py-2 mt-1 border rounded-md bg-background disabled:opacity-60 ${
                  errors.slug ? "border-red-500" : ""
                }`}
                placeholder="auto-generated-from-title"
              />
              <p className="text-xs text-muted-foreground mt-1">
                {isEdit
                  ? "The slug is fixed after creation so existing links keep working."
                  : "Used in the public URL: /blogs/your-slug"}
              </p>
              {errors.slug && (
                <p className="text-red-500 text-xs mt-1">{errors.slug}</p>
              )}
            </div>

            <div>
              <label htmlFor="blog-description" className="text-sm font-medium">
                Description *
              </label>
              <textarea
                id="blog-description"
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                rows={4}
                className={`w-full px-3 py-2 mt-1 border rounded-md bg-background resize-none ${
                  errors.description ? "border-red-500" : ""
                }`}
                placeholder="A short summary shown in the blog list (minimum 10 characters)"
              />
              <div className="flex justify-between items-center mt-1">
                {errors.description ? (
                  <p className="text-red-500 text-xs">{errors.description}</p>
                ) : (
                  <span />
                )}
                <p className="text-xs text-muted-foreground ml-auto">
                  {form.description.length}/10 minimum
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Content</CardTitle>
            <CardDescription>
              Write the full post. Images and links are supported.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RichTextEditor
              value={form.content}
              onChange={(content) => updateField("content", content)}
              placeholder="Start writing your blog post..."
            />
            {errors.content && (
              <p className="text-red-500 text-xs mt-2">{errors.content}</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cover image</CardTitle>
            <CardDescription>
              Upload an image or use an external URL
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ImageUpload
              value={form.image}
              altText={form.imageAlt}
              onChange={(imageUrl, altText) => {
                setForm((prev) => ({
                  ...prev,
                  image: imageUrl,
                  imageAlt: altText ?? prev.imageAlt,
                }));
              }}
              onAltTextChange={(altText) => updateField("imageAlt", altText)}
              onRemove={() => {
                setForm((prev) => ({ ...prev, image: "", imageAlt: "" }));
              }}
              placeholder="Add a cover image for your blog"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Tag className="w-5 h-5" />
              Metadata
            </CardTitle>
            <CardDescription>
              Publishing date, reading time, category, and tags
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="blog-reading-time"
                  className="text-sm font-medium flex items-center gap-2"
                >
                  <Clock className="w-4 h-4" />
                  Reading time (minutes) *
                </label>
                <input
                  id="blog-reading-time"
                  type="number"
                  min={1}
                  max={120}
                  value={form.readingTime}
                  onChange={(e) => updateField("readingTime", e.target.value)}
                  className={`w-full px-3 py-2 mt-1 border rounded-md bg-background ${
                    errors.readingTime ? "border-red-500" : ""
                  }`}
                />
                {errors.readingTime && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.readingTime}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="blog-date" className="text-sm font-medium">
                  Date *
                </label>
                <input
                  id="blog-date"
                  type="text"
                  value={form.date}
                  onChange={(e) => updateField("date", e.target.value)}
                  className={`w-full px-3 py-2 mt-1 border rounded-md bg-background ${
                    errors.date ? "border-red-500" : ""
                  }`}
                  placeholder="2026-01-15"
                />
                {errors.date && (
                  <p className="text-red-500 text-xs mt-1">{errors.date}</p>
                )}
              </div>

              <div>
                <label htmlFor="blog-status" className="text-sm font-medium">
                  Status
                </label>
                <select
                  id="blog-status"
                  value={form.status}
                  onChange={(e) =>
                    updateField(
                      "status",
                      e.target.value as "draft" | "published"
                    )
                  }
                  className="w-full px-3 py-2 mt-1 border rounded-md bg-background"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="blog-category" className="text-sm font-medium">
                Category
              </label>
              <input
                id="blog-category"
                type="text"
                value={form.category}
                onChange={(e) => updateField("category", e.target.value)}
                className="w-full px-3 py-2 mt-1 border rounded-md bg-background"
                placeholder="Programming"
              />
            </div>

            <div>
              <label htmlFor="blog-tags" className="text-sm font-medium">
                Tags (comma separated)
              </label>
              <input
                id="blog-tags"
                type="text"
                value={form.tags}
                onChange={(e) => updateField("tags", e.target.value)}
                className="w-full px-3 py-2 mt-1 border rounded-md bg-background"
                placeholder="nextjs, react, tutorial"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <Button type="submit" disabled={isSaving}>
                <Save className="w-4 h-4 mr-2" />
                {isSaving
                  ? "Saving..."
                  : isEdit
                    ? "Update blog"
                    : "Create blog"}
              </Button>

              <Link href="/admin/blogs">
                <Button variant="outline" type="button" disabled={isSaving}>
                  Cancel
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
