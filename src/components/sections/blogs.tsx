"use client";

import { ArrowUpRight, Eye } from "lucide-react";
import {
  SectionHeading,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/scroll-reveal";
import { useAllViewCounts } from "@/hooks/use-view-count";

interface IBlogData {
  DATE: string;
  TIME: string;
  LINK: string;
  DESCRIPTION: string;
  IMAGE?: string;
  IMAGE_ALT?: string;
}

function formatCount(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export function Blogs({ data }: { data: Record<string, IBlogData> }) {
  const { counts } = useAllViewCounts();

  return (
    <div id="blogs" className="py-10">
      <SectionHeading>technical blogs.</SectionHeading>

      <StaggerContainer
        as="ul"
        className="flex flex-col gap-12 mt-4 font-normal text-primary/90 text-base"
        staggerDelay={0.13}
      >
        {Object.entries(data).map(([key, value]) => {
          const slug = encodeURIComponent(key);
          const viewCount = counts[slug] ?? 0;

          return (
            <StaggerItem key={key} preset="borderSlide" as="li" className="cursor-target">
              <div className="pl-4 border-muted-foreground hover:border-primary border-l size-full transition-all duration-300">
                <div className="flex gap-4 items-start">
                  {/* Cover Image */}
                  {value.IMAGE && (
                    <div className="flex-shrink-0">
                      <img
                        src={value.IMAGE}
                        alt={value.IMAGE_ALT || key}
                        className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg border"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    </div>
                  )}

                  <div className="flex-1">
                    <p className="text-primary/90 text-lg">
                      {key}{" "}
                      <span className="inline-block bg-secondary max-sm:mb-2 ml-2 px-2 py-1 rounded text-xs">
                        {value.DATE}
                      </span>
                    </p>

                    <p className="flex items-center gap-2 text-sm flex-wrap">
                      <a
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1"
                        href={value.LINK}
                      >
                        Read more <ArrowUpRight size={18} />
                      </a>
                      <span className="text-muted-foreground/60">·</span>
                      <span className="px-1 py-px text-xs text-muted-foreground">
                        {value.TIME} min read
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
                      {value.DESCRIPTION}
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
