"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  Github,
  Linkedin,
  Mail,
  Youtube,
  Facebook,
  Instagram,
  MessageCircle,
  Lightbulb,
} from "lucide-react";
import {
  SectionHeading,
  ScrollReveal,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/scroll-reveal";

// Custom X (Twitter) icon
const XIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className || "w-5 h-5"} fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

// Custom TikTok icon
const TikTokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className || "w-5 h-5"} fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
  </svg>
);

// ═══════════════════════════════════════════════════════════
// NEWSLETTER SECTION
// ═══════════════════════════════════════════════════════════

function Newsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus("loading");

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to subscribe");
      }

      setStatus("success");
      setMessage(data.message);
      setEmail("");
    } catch (error) {
      setStatus("error");
      setMessage(
        error instanceof Error ? error.message : "Something went wrong"
      );
    }

    // Reset after 3 seconds
    setTimeout(() => {
      setStatus("idle");
      setMessage("");
    }, 3000);
  };

  return (
    <section
      aria-labelledby="newsletter-heading"
      className="relative border-y border-border/70 py-8"
    >
      <div className="flex items-baseline justify-between gap-4 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
        <span>weekly letter</span>
        <span className="tabular-nums">build in public / 01</span>
      </div>

      <div className="mt-5 grid gap-8 md:grid-cols-[1fr_minmax(0,20rem)] md:items-end">
        <div>
          <h3
            id="newsletter-heading"
            className="max-w-md font-medium text-2xl sm:text-3xl tracking-tight text-primary/90"
          >
            Notes from the build.
          </h3>
          <p className="max-w-md mt-2 text-muted-foreground text-sm">
            Lessons learned, mistakes made, wins celebrated — one honest letter
            a week from a 17-year-old building in public.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="w-full">
          <label
            htmlFor="newsletter-email"
            className="block text-muted-foreground text-xs"
          >
            Your inbox
          </label>
          <div className="flex items-center gap-3 mt-2 pb-2 border-b border-muted-foreground/40 focus-within:border-primary transition-colors">
            <input
              id="newsletter-email"
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={status === "loading" || status === "success"}
              className="min-w-0 flex-1 bg-transparent text-primary text-sm placeholder:text-muted-foreground/60 focus:outline-none disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={status === "loading" || status === "success" || !email}
              className="cursor-target inline-flex shrink-0 items-center gap-1.5 font-medium text-primary/90 hover:text-primary text-sm transition-opacity disabled:opacity-40"
            >
              {status === "loading" ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-muted-foreground/30 border-t-primary rounded-full animate-spin" />
                  <span>Sending</span>
                </>
              ) : status === "success" ? (
                <span>Subscribed</span>
              ) : status === "error" ? (
                <span>Try again</span>
              ) : (
                <>
                  <span>Subscribe</span>
                  <ArrowUpRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          <div
            className="min-h-5 mt-2 text-xs"
            role="status"
            aria-live="polite"
          >
            {message ? (
              <p
                className={
                  status === "error"
                    ? "text-destructive"
                    : "text-muted-foreground"
                }
              >
                {message}
              </p>
            ) : (
              <p className="text-muted-foreground/80">
                No spam. Unsubscribe anytime.
              </p>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════
// CONNECT OPTIONS
// ═══════════════════════════════════════════════════════════

interface ConnectOption {
  icon: React.ReactNode;
  title: string;
  description: string;
  action: string;
  url: string;
  highlight?: boolean;
}

function ConnectLink({ option }: { option: ConnectOption }) {
  return (
    <a
      href={option.url}
      target="_blank"
      rel="noopener noreferrer"
      className="cursor-target group block w-full"
    >
      <div className="pl-4 border-muted-foreground group-hover:border-primary border-l size-full transition-colors duration-300">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-6">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-primary/90 text-lg">
              <span className="text-muted-foreground group-hover:text-primary transition-colors">
                {option.icon}
              </span>
              {option.title}
            </p>
            <p className="mt-0.5 text-muted-foreground text-sm">
              {option.description}
            </p>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1 text-sm transition-colors ${
              option.highlight
                ? "text-primary"
                : "text-muted-foreground group-hover:text-primary"
            }`}
          >
            {option.action}
            <ArrowUpRight size={16} />
          </span>
        </div>
      </div>
    </a>
  );
}

// ═══════════════════════════════════════════════════════════
// MAIN CONTACT SECTION
// ═══════════════════════════════════════════════════════════

export function Contact({ data }: { data: Record<string, string> }) {
  const connectOptions: ConnectOption[] = [
    {
      icon: <XIcon className="w-4 h-4" />,
      title: "Follow on X",
      description: "Daily thoughts, progress updates, and real-time learnings.",
      action: "Let's connect",
      url: data.X,
      highlight: true,
    },
    {
      icon: <MessageCircle className="w-4 h-4" />,
      title: "DM me",
      description: "Got questions? Ideas? Just want to say hi?",
      action: "Send a message",
      url: data.X,
    },
    {
      icon: <Lightbulb className="w-4 h-4" />,
      title: "Collaborate",
      description: "Building something cool? Let's build it together.",
      action: "Pitch your idea",
      url: data.EMAIL,
    },
  ];

  const socialLinks = [
    { label: "Email", icon: <Mail className="w-4 h-4" />, url: data.EMAIL },
    {
      label: "GitHub",
      icon: <Github className="w-4 h-4" />,
      url: data.GITHUB,
    },
    {
      label: "LinkedIn",
      icon: <Linkedin className="w-4 h-4" />,
      url: data.LINKEDIN,
    },
    {
      label: "YouTube",
      icon: <Youtube className="w-4 h-4" />,
      url: data.YOUTUBE,
    },
    {
      label: "Facebook",
      icon: <Facebook className="w-4 h-4" />,
      url: data.FACEBOOK,
    },
    {
      label: "Instagram",
      icon: <Instagram className="w-4 h-4" />,
      url: data.INSTAGRAM,
    },
    {
      label: "TikTok",
      icon: <TikTokIcon className="w-4 h-4" />,
      url: data.TIKTOK,
    },
  ];

  return (
    <section id="contact" className="py-10">
      <SectionHeading>let&apos;s talk.</SectionHeading>

      <ScrollReveal delay={0.05}>
        <p className="mt-4 max-w-2xl text-muted-foreground text-base">
          Whether you want to follow the journey, collaborate on a project, or
          just chat about tech and business — my inbox is open.
        </p>
      </ScrollReveal>

      <div className="mt-10">
        <ScrollReveal delay={0.1}>
          <Newsletter />
        </ScrollReveal>
      </div>

      <StaggerContainer
        as="ul"
        className="flex flex-col gap-8 mt-10"
        staggerDelay={0.12}
      >
        {connectOptions.map((option) => (
          <StaggerItem
            key={option.title}
            preset="borderSlide"
            as="li"
          >
            <ConnectLink option={option} />
          </StaggerItem>
        ))}
      </StaggerContainer>

      <ScrollReveal delay={0.15}>
        <div className="mt-10">
          <h3 className="font-medium text-primary/90 text-base">elsewhere.</h3>
          <ul className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-3 mt-3 pt-3 border-t border-border/60">
            {socialLinks.map((social) => (
              <li key={social.label}>
                <a
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cursor-target group inline-flex items-center gap-2 text-muted-foreground hover:text-primary text-sm transition-colors"
                >
                  <span className="text-muted-foreground/70 group-hover:text-primary transition-colors">
                    {social.icon}
                  </span>
                  {social.label}
                  <ArrowUpRight
                    size={14}
                    className="opacity-40 group-hover:opacity-100 transition-opacity"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </ScrollReveal>

      <ScrollReveal delay={0.2}>
        <p className="mt-8 pt-4 border-t border-border/60 text-muted-foreground/80 text-xs">
          Usually replies within 24 hours.
        </p>
      </ScrollReveal>
    </section>
  );
}
