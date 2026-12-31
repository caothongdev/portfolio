"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import DOMPurify from "dompurify";
import { markdownToHtml } from "@/lib/markdown";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Tag,
  ExternalLink,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import type { BlogPost } from "@/types/blog";

export default function AdminBlogPreviewPage() {
  const params = useParams();
  const router = useRouter();
  const slug = decodeURIComponent(String(params.slug));
  const [blog, setBlog] = useState<BlogPost | null>(null);
  const [safeContent, setSafeContent] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadBlog() {
      try {
        const response = await fetch(
          `/api/blogs?slug=${encodeURIComponent(slug)}`
        );

        if (!response.ok) throw new Error("Blog not found");

        const data: BlogPost = await response.json();
        if (active) setBlog(data);
      } catch (error) {
        console.error("Error loading blog:", error);
        toast.error("Blog not found");
        router.replace("/admin/blogs");
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadBlog();

    return () => {
      active = false;
    };
  }, [slug, router]);

  useEffect(() => {
    if (blog?.content) {
      setSafeContent(DOMPurify.sanitize(markdownToHtml(blog.content)));
    } else {
      setSafeContent("");
    }
  }, [blog]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading blog...</p>
        </div>
      </div>
    );
  }

  if (!blog) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        <Link href="/admin/blogs">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </Link>

        <Link href={`/admin/blogs/edit/${encodeURIComponent(blog.slug)}`}>
          <Button variant="outline" size="sm">
            Edit
          </Button>
        </Link>

        {blog.status === "published" && (
          <Link
            href={`/blogs/${encodeURIComponent(blog.slug)}`}
            target="_blank"
          >
            <Button variant="outline" size="sm">
              <ExternalLink className="w-4 h-4 mr-2" />
              View public page
            </Button>
          </Link>
        )}
      </div>

      <Card>
        <CardHeader>
          {blog.image && (
            <img
              src={blog.image}
              alt={blog.image_alt || blog.title}
              className="w-full h-64 object-cover rounded-lg mb-6"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          )}

          <div className="flex items-center gap-3">
            <CardTitle className="text-3xl font-bold">{blog.title}</CardTitle>
            <span
              className={`px-2 py-1 rounded-full text-xs font-medium ${
                blog.status === "published"
                  ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
                  : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
              }`}
            >
              {blog.status === "published" ? "Published" : "Draft"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              {blog.date}
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {blog.reading_time} min read
            </div>
            {blog.category && (
              <div className="flex items-center gap-1">
                <Tag className="w-4 h-4" />
                {blog.category}
              </div>
            )}
          </div>

          {(blog.tags ?? []).length > 0 && (
            <div className="flex flex-wrap gap-2">
              {(blog.tags ?? []).map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-1 bg-muted rounded-md text-xs"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <CardDescription className="text-base">
            {blog.description}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div
            className="prose prose-lg max-w-none"
            dangerouslySetInnerHTML={{ __html: safeContent }}
          />
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground text-center">
        Last updated: {new Date(blog.updated_at).toLocaleString()}
      </p>
    </div>
  );
}
