"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { LogOut, Settings, FileText, Home, BookOpen } from "lucide-react";
import Link from "next/link";
import { logActivity } from "@/lib/activity-logger";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  const loading = status === "loading";
  const isAuthenticated = status === "authenticated" && session?.user?.role === "admin";

  useEffect(() => {
    // Skip auth check for login page
    if (pathname === "/admin/login") {
      return;
    }

    // Redirect to login if not authenticated (and not loading)
    if (status === "unauthenticated") {
      router.push("/admin/login");
    }
  }, [status, router, pathname]);

  const handleLogout = async () => {
    logActivity.adminLogout();
    await signOut({ callbackUrl: "/admin/login" });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Checking access permissions...</p>
        </div>
      </div>
    );
  }

  // Render login page without admin layout
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  // Show loading or redirect if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Admin Header */}
      <header className="border-b bg-card">
        <div className="flex h-16 items-center px-6">
          <h1 className="text-xl font-semibold">Admin Dashboard</h1>
          
          <div className="ml-auto flex items-center space-x-4">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <Home className="w-4 h-4 mr-2" />
                Home
              </Button>
            </Link>
            
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Admin Sidebar & Content */}
      <div className="flex">
        {/* Sidebar */}
        <nav className="w-64 bg-card border-r min-h-screen p-4">
          <div className="space-y-2">
            <Link href="/admin">
              <Button variant="ghost" className="w-full justify-start">
                <Home className="w-4 h-4 mr-2" />
                Dashboard
              </Button>
            </Link>
            
            <Link href="/admin/blogs">
              <Button variant="ghost" className="w-full justify-start">
                <FileText className="w-4 h-4 mr-2" />
                Manage Blogs
              </Button>
            </Link>

            <Link href="/admin/books">
              <Button variant="ghost" className="w-full justify-start">
                <BookOpen className="w-4 h-4 mr-2" />
                Manage Books
              </Button>
            </Link>

            <Link href="/admin/settings">
              <Button variant="ghost" className="w-full justify-start">
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button>
            </Link>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}