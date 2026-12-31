"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Edit,
  Trash,
  Eye,
  Filter,
  Download,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import { SearchBar } from "@/components/ui/search-bar";
import { Pagination } from "@/components/ui/pagination";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { toast } from "sonner";
import { logActivity } from "@/lib/activity-logger";
import type { BlogPost } from "@/types/blog";

const ITEMS_PER_PAGE = 10;

export default function BlogsManagement() {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "published" | "draft"
  >("all");
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [blogToDelete, setBlogToDelete] = useState<BlogPost | null>(null);

  const loadBlogs = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/blogs");
      if (!response.ok) throw new Error("Failed to load blogs");
      const data: BlogPost[] = await response.json();
      setBlogs(data);
    } catch (error) {
      console.error("Error loading blogs:", error);
      toast.error("Failed to load blogs");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBlogs();
  }, [loadBlogs]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter]);

  const filteredBlogs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return blogs.filter((blog) => {
      if (statusFilter !== "all" && blog.status !== statusFilter) {
        return false;
      }

      if (!query) return true;

      return (
        blog.title.toLowerCase().includes(query) ||
        blog.description.toLowerCase().includes(query) ||
        blog.slug.toLowerCase().includes(query) ||
        (blog.tags ?? []).some((tag) => tag.toLowerCase().includes(query))
      );
    });
  }, [blogs, searchQuery, statusFilter]);

  const stats = useMemo(
    () => ({
      total: blogs.length,
      published: blogs.filter((b) => b.status === "published").length,
      draft: blogs.filter((b) => b.status === "draft").length,
    }),
    [blogs]
  );

  const totalPages = Math.ceil(filteredBlogs.length / ITEMS_PER_PAGE);
  const paginatedBlogs = filteredBlogs.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const confirmDelete = async () => {
    if (!blogToDelete) return;

    try {
      const response = await fetch(
        `/api/blogs?slug=${encodeURIComponent(blogToDelete.slug)}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Failed to delete blog");
      }

      toast.success("Blog deleted");
      logActivity.blogDeleted(blogToDelete.title);
      setDeleteDialogOpen(false);
      setBlogToDelete(null);
      await loadBlogs();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete blog"
      );
    }
  };

  const handleExport = () => {
    try {
      const blob = new Blob([JSON.stringify(blogs, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `blogs-backup-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("Backup exported");
      logActivity.dataExported();
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Failed to export backup");
    }
  };

  const getStatusBadge = (status: BlogPost["status"]) => (
    <span
      className={`px-2 py-1 rounded-full text-xs font-medium ${
        status === "published"
          ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
          : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
      }`}
    >
      {status === "published" ? "Published" : "Draft"}
    </span>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p>Loading blogs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">Manage Blogs</h1>
          <p className="text-muted-foreground">
            Create, edit, and publish blog posts stored in Postgres
          </p>
          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
            <span>Total: {stats.total}</span>
            <span>Published: {stats.published}</span>
            <span>Draft: {stats.draft}</span>
          </div>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" size="sm" onClick={loadBlogs}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Link href="/admin/blogs/new">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create new blog
            </Button>
          </Link>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <SearchBar
                onSearch={setSearchQuery}
                placeholder="Search by title, description, slug, or tags..."
                defaultValue={searchQuery}
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as "all" | "published" | "draft"
                  )
                }
                className="px-3 py-2 border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="all">All</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {paginatedBlogs.map((blog) => (
          <Card key={blog.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex justify-between items-start gap-4">
                {blog.image && (
                  <div className="flex-shrink-0">
                    <img
                      src={blog.image}
                      alt={blog.image_alt || blog.title}
                      className="w-20 h-20 object-cover rounded-lg border"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <CardTitle className="text-lg">{blog.title}</CardTitle>
                    {getStatusBadge(blog.status)}
                  </div>

                  <CardDescription className="mb-3">
                    {blog.description}
                  </CardDescription>

                  <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                    <span>Date: {blog.date}</span>
                    <span>{blog.reading_time} min read</span>
                    <span className="font-mono text-xs">
                      /blogs/{blog.slug}
                    </span>
                    <span>
                      Updated: {new Date(blog.updated_at).toLocaleDateString()}
                    </span>
                  </div>

                  {(blog.tags ?? []).length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-3">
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
                </div>

                <div className="flex gap-2 shrink-0">
                  <Link href={`/admin/blogs/${encodeURIComponent(blog.slug)}`}>
                    <Button variant="ghost" size="sm" title="Preview blog">
                      <Eye className="w-4 h-4" />
                    </Button>
                  </Link>

                  {blog.status === "published" && (
                    <Link
                      href={`/blogs/${encodeURIComponent(blog.slug)}`}
                      target="_blank"
                    >
                      <Button
                        variant="ghost"
                        size="sm"
                        title="View public page"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </Link>
                  )}

                  <Link
                    href={`/admin/blogs/edit/${encodeURIComponent(blog.slug)}`}
                  >
                    <Button variant="ghost" size="sm" title="Edit">
                      <Edit className="w-4 h-4" />
                    </Button>
                  </Link>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setBlogToDelete(blog);
                      setDeleteDialogOpen(true);
                    }}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    title="Delete"
                  >
                    <Trash className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>

      {filteredBlogs.length === 0 && !isLoading && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="text-center">
              {searchQuery || statusFilter !== "all" ? (
                <>
                  <h3 className="text-lg font-semibold">No blogs found</h3>
                  <p className="text-muted-foreground mt-2 mb-4">
                    Try changing your search keywords or filters
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchQuery("");
                      setStatusFilter("all");
                    }}
                  >
                    Clear filters
                  </Button>
                </>
              ) : (
                <>
                  <h3 className="text-lg font-semibold">No blogs yet</h3>
                  <p className="text-muted-foreground mt-2 mb-4">
                    Create your first blog post
                  </p>
                  <Link href="/admin/blogs/new">
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      Create first blog
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={confirmDelete}
        title="Delete blog"
        description={`Are you sure you want to delete "${blogToDelete?.title ?? ""}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </div>
  );
}
