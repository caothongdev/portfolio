"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, Eye, FileText, Plus, RefreshCw } from "lucide-react";
import Link from "next/link";
import { RecentActivities } from "@/components/ui/recent-activities";
import type { BlogPost } from "@/types/blog";
import type { Book } from "@/types";

interface Stats {
  totalBlogs: number;
  publishedBlogs: number;
  draftBlogs: number;
  totalBooks: number;
  publishedBooks: number;
  totalViews: number;
}

const initialStats: Stats = {
  totalBlogs: 0,
  publishedBlogs: 0,
  draftBlogs: 0,
  totalBooks: 0,
  publishedBooks: 0,
  totalViews: 0,
};

export default function AdminDashboard() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<Stats>(initialStats);
  const [isLoading, setIsLoading] = useState(true);

  const loadStats = async () => {
    setIsLoading(true);
    try {
      const [blogsRes, booksRes, viewsRes] = await Promise.all([
        fetch("/api/blogs"),
        fetch("/api/books"),
        fetch("/api/views"),
      ]);

      const blogs: BlogPost[] = blogsRes.ok ? await blogsRes.json() : [];
      const books: Book[] = booksRes.ok ? await booksRes.json() : [];
      const viewsData = viewsRes.ok ? await viewsRes.json() : {};
      const totalViews = Object.values(
        (viewsData.counts ?? {}) as Record<string, number>
      ).reduce((sum, count) => sum + count, 0);

      setStats({
        totalBlogs: blogs.length,
        publishedBlogs: blogs.filter((blog) => blog.status === "published")
          .length,
        draftBlogs: blogs.filter((blog) => blog.status === "draft").length,
        totalBooks: books.length,
        publishedBooks: books.filter((book) => book.published).length,
        totalViews,
      });
    } catch (error) {
      console.error("Error loading dashboard stats:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            {session?.user?.email
              ? `Signed in as ${session.user.email}`
              : "Portfolio admin panel"}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={loadStats}
          disabled={isLoading}
        >
          <RefreshCw
            className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Blogs</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalBlogs}</div>
            <p className="text-xs text-muted-foreground">
              {stats.publishedBlogs} published · {stats.draftBlogs} drafts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Books</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalBooks}</div>
            <p className="text-xs text-muted-foreground">
              {stats.publishedBooks} published
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Blog Views</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.totalViews.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Across all tracked posts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Security</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Server</div>
            <p className="text-xs text-muted-foreground">
              Session-protected admin APIs
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Frequently used functions</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4">
          <Link href="/admin/blogs/new">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create new blog
            </Button>
          </Link>

          <Link href="/admin/books/new">
            <Button variant="outline">
              <Plus className="w-4 h-4 mr-2" />
              Add new book
            </Button>
          </Link>

          <Link href="/admin/blogs">
            <Button variant="outline">
              <FileText className="w-4 h-4 mr-2" />
              Manage blogs
            </Button>
          </Link>

          <Link href="/admin/books">
            <Button variant="outline">
              <BookOpen className="w-4 h-4 mr-2" />
              Manage books
            </Button>
          </Link>
        </CardContent>
      </Card>

      <RecentActivities limit={5} />
    </div>
  );
}
