"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import DOMPurify from "dompurify";
import { markdownToHtml } from "@/lib/markdown";
import { ArrowLeft, Calendar, Clock, Tag, Eye, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatViewCount } from "@/lib/reading-time";
import { useViewCount } from "@/hooks/use-view-count";
import type { BlogPost } from "@/types/blog";

export default function BlogDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = decodeURIComponent(String(params.slug));
  const [blog, setBlog] = useState<BlogPost | null>(null);
  const [safeContent, setSafeContent] = useState("");
  const [loading, setLoading] = useState(true);

  const { count: views } = useViewCount({ slug, increment: true });

  useEffect(() => {
    let active = true;

    async function loadBlog() {
      try {
        const response = await fetch(
          `/api/blogs?slug=${encodeURIComponent(slug)}`
        );
        if (!response.ok) {
          if (active) setBlog(null);
          return;
        }
        const data: BlogPost = await response.json();
        if (active) setBlog(data);
      } catch (error) {
        console.error("Error loading blog:", error);
        if (active) setBlog(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadBlog();

    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (blog?.content) {
      setSafeContent(DOMPurify.sanitize(markdownToHtml(blog.content)));
    } else {
      setSafeContent("");
    }
  }, [blog]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <h1 className="text-4xl font-bold">Blog not found</h1>
        <p className="text-muted-foreground">
          The blog you are looking for does not exist or has been removed.
        </p>
        <Button onClick={() => router.push("/#blogs")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to home
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Button
          variant="ghost"
          onClick={() => router.push("/#blogs")}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <Card className="p-8">
          <header className="mb-8 border-b pb-6">
            <h1 className="text-4xl font-bold mb-4">{blog.title}</h1>

            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>{blog.date}</span>
              </div>

              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>{blog.reading_time} min read</span>
              </div>

              {views > 0 && (
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  <span>{formatViewCount(views)}</span>
                </div>
              )}

              {blog.category && (
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  <span>{blog.category}</span>
                </div>
              )}

              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                <span className="font-mono text-xs">/blogs/{blog.slug}</span>
              </div>
            </div>

            {(blog.tags ?? []).length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {(blog.tags ?? []).map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-primary/10 text-primary text-xs rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </header>

          {blog.image && (
            <div className="mb-8 rounded-lg overflow-hidden">
              <img
                src={blog.image}
                alt={blog.image_alt || blog.title}
                className="w-full h-auto object-cover"
              />
            </div>
          )}

          <div className="mb-8">
            <p className="text-lg text-muted-foreground leading-relaxed">
              {blog.description}
            </p>
          </div>

          <div
            className="prose prose-slate dark:prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: safeContent }}
          />

          <footer className="mt-8 pt-6 border-t">
            <div className="text-sm text-muted-foreground">
              <p>
                Updated:{" "}
                {new Date(blog.updated_at).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
          </footer>
        </Card>
      </div>
    </div>
  );
}
