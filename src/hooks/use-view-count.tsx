"use client";

import { useEffect, useState, useCallback } from "react";

interface UseViewCountOptions {
  slug: string;
  increment?: boolean;
}

export function useViewCount({ slug, increment = false }: UseViewCountOptions) {
  const [count, setCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;

    const controller = new AbortController();

    async function loadAndIncrement() {
      try {
        if (increment) {
          // Check sessionStorage to avoid double-counting same visit
          const viewed = sessionStorage.getItem(`viewed-${slug}`);
          if (!viewed) {
            const res = await fetch("/api/views", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ slug }),
              signal: controller.signal,
            });
            const data = await res.json();
            setCount(data.count ?? 0);
            sessionStorage.setItem(`viewed-${slug}`, "1");
          } else {
            // Already viewed this session, just fetch
            const res = await fetch(`/api/views?slug=${encodeURIComponent(slug)}`, {
              signal: controller.signal,
            });
            const data = await res.json();
            setCount(data.count ?? 0);
          }
        } else {
          const res = await fetch(`/api/views?slug=${encodeURIComponent(slug)}`, {
            signal: controller.signal,
          });
          const data = await res.json();
          setCount(data.count ?? 0);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          console.error("View count error:", err);
        }
      } finally {
        setLoading(false);
      }
    }

    loadAndIncrement();

    return () => controller.abort();
  }, [slug, increment]);

  return { count, loading };
}

export function useAllViewCounts() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/views");
      const data = await res.json();
      setCounts(data.counts ?? {});
    } catch (err) {
      console.error("All view counts error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { counts, loading, refresh };
}
