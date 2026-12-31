"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { BlogEditor } from "@/components/admin/blog-editor";
import type { BlogPost } from "@/types/blog";

export default function EditBlogPage() {
  const params = useParams();
  const router = useRouter();
  const slug = decodeURIComponent(String(params.slug));
  const [blog, setBlog] = useState<BlogPost | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadBlog() {
      try {
        const response = await fetch(
          `/api/blogs?slug=${encodeURIComponent(slug)}`
        );

        if (!response.ok) {
          throw new Error("Blog not found");
        }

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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p>Loading blog...</p>
        </div>
      </div>
    );
  }

  if (!blog) return null;

  return <BlogEditor initial={blog} />;
}
