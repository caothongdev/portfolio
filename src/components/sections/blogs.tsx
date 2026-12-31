"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Eye } from "lucide-react";
import {
  SectionHeading,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/scroll-reveal";
import { useAllViewCounts } from "@/hooks/use-view-count";
import type { BlogPost } from "@/types/blog";

interface IBlogData {
  DATE: string;
  TIME: string;
  LINK: string;
  DESCRIPTION: string;
  IMAGE?: string;
  IMAGE_ALT?: string;
}

interface BlogListItem {
  key: string;
  title: string;
  href: string;
  external: boolean;
  date: string;
  minutes: string | number;
  description: string;
  image?: string;
  imageAlt?: string;
  viewSlug: string;
}

function formatCount(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export function Blogs({ data }: { data: Record<string, IBlogData> }) {
  const { counts } = useAllViewCounts();
  const [posts, setPosts] = useState<BlogPost[]>([]);

  useEffect(() => {
    let active = true;

    async function loadPosts() {
      try {
        const response = await fetch("/api/blogs?published=true");
        if (!response.ok) return;
        const rows: BlogPost[] = await response.json();
        if (active) setPosts(rows);
      } catch (error) {
        console.error("Error loading blogs:", error);
      }
    }

    loadPosts();

    return () => {
      active = false;
    };
  }, []);

  const items: BlogListItem[] = [
    ...posts.map((post) => ({
      key: post.id,
      title: post.title,
      href: `/blogs/${encodeURIComponent(post.slug)}`,
      external: false,
      date: post.date,
      minutes: post.reading_time,
      description: post.description,
      image: post.image || undefined,
      imageAlt: post.image_alt || post.title,
      viewSlug: post.slug,
    })),
    ...Object.entries(data).map(([key, value]) => ({
      key: `static-${key}`,
      title: key,
      href: value.LINK,
      external: value.LINK.startsWith("http"),
      date: value.DATE,
      minutes: value.TIME,
      description: value.DESCRIPTION,
      image: value.IMAGE,
      imageAlt: value.IMAGE_ALT,
      viewSlug: encodeURIComponent(key),
    })),
  ];

  return (
    <div id="blogs" className="py-10">
      <SectionHeading>technical blogs.</SectionHeading>

      <StaggerContainer
        as="ul"
        className="flex flex-col gap-12 mt-4 font-normal text-primary/90 text-base"
        staggerDelay={0.13}
      >
        {items.map((item) => {
          const viewCount = counts[item.viewSlug] ?? 0;

          return (
            <StaggerItem
              key={item.key}
              preset="borderSlide"
              as="li"
              className="cursor-target"
            >
              <div className="pl-4 border-muted-foreground hover:border-primary border-l size-full transition-all duration-300">
                <div className="flex gap-4 items-start">
                  {item.image && (
                    <div className="flex-shrink-0">
                      <img
                        src={item.image}
                        alt={item.imageAlt || item.title}
                        className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg border"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    </div>
                  )}

                  <div className="flex-1">
                    <p className="text-primary/90 text-lg">
                      {item.title}{" "}
                      <span className="inline-block bg-secondary max-sm:mb-2 ml-2 px-2 py-1 rounded text-xs">
                        {item.date}
                      </span>
                    </p>

                    <p className="flex items-center gap-2 text-sm flex-wrap">
                      {item.external ? (
                        <a
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1"
                          href={item.href}
                        >
                          Read more <ArrowUpRight size={18} />
                        </a>
                      ) : (
                        <Link
                          className="flex items-center gap-1"
                          href={item.href}
                        >
                          Read more <ArrowUpRight size={18} />
                        </Link>
                      )}
                      <span className="text-muted-foreground/60">·</span>
                      <span className="px-1 py-px text-xs text-muted-foreground">
                        {item.minutes} min read
                      </span>
                      {viewCount > 0 && (
                        <>
                          <span className="text-muted-foreground/60">·</span>
                          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
                            <Eye size={12} className="opacity-60" />
                            {formatCount(viewCount)}
                          </span>
                        </>
                      )}
                    </p>

                    <p className="mt-1 text-muted-foreground text-sm text-justify line-clamp-3">
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>
            </StaggerItem>
          );
        })}
      </StaggerContainer>
    </div>
  );
}
