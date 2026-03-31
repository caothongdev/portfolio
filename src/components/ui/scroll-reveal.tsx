"use client";

import { motion, useInView, type Variants } from "framer-motion";
import { useRef, type ReactNode } from "react";

// ─────────────────────────────────────────────────────────
// ANIMATION PRESETS — editorial, measured, no bounce
// ─────────────────────────────────────────────────────────

const EASE_REVEAL = [0.25, 0.1, 0.25, 1.0] as const;
const EASE_SOFT = [0.33, 0, 0.2, 1] as const;

const presets = {
  fadeUp: {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0 },
  },
  fadeLeft: {
    hidden: { opacity: 0, x: -32 },
    visible: { opacity: 1, x: 0 },
  },
  fadeRight: {
    hidden: { opacity: 0, x: 32 },
    visible: { opacity: 1, x: 0 },
  },
  scaleUp: {
    hidden: { opacity: 0, scale: 0.92 },
    visible: { opacity: 1, scale: 1 },
  },
  clipReveal: {
    hidden: { opacity: 0, clipPath: "inset(100% 0% 0% 0%)" },
    visible: { opacity: 1, clipPath: "inset(0% 0% 0% 0%)" },
  },
  borderSlide: {
    hidden: { opacity: 0, x: -16, borderLeftColor: "transparent" },
    visible: { opacity: 1, x: 0 },
  },
} satisfies Record<string, Variants>;

type PresetName = keyof typeof presets;

// ─────────────────────────────────────────────────────────
// <ScrollReveal> — wraps a section, fades in on scroll
// ─────────────────────────────────────────────────────────

interface ScrollRevealProps {
  children: ReactNode;
  preset?: PresetName;
  delay?: number;
  duration?: number;
  className?: string;
  as?: "div" | "section" | "li" | "ul";
  once?: boolean;
  amount?: number;
}

export function ScrollReveal({
  children,
  preset = "fadeUp",
  delay = 0,
  duration = 0.7,
  className,
  as = "div",
  once = true,
  amount = 0.15,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once, amount });

  const variants = presets[preset];
  const Component = motion[as] as typeof motion.div;

  return (
    <Component
      ref={ref}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={variants}
      transition={{
        duration,
        delay,
        ease: EASE_REVEAL,
      }}
      className={className}
    >
      {children}
    </Component>
  );
}

// ─────────────────────────────────────────────────────────
// <StaggerContainer> — orchestrates staggered children
// ─────────────────────────────────────────────────────────

interface StaggerContainerProps {
  children: ReactNode;
  className?: string;
  as?: "div" | "ul" | "ol";
  staggerDelay?: number;
  once?: boolean;
  amount?: number;
}

export function StaggerContainer({
  children,
  className,
  as = "div",
  staggerDelay = 0.12,
  once = true,
  amount = 0.1,
}: StaggerContainerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once, amount });

  const Component = motion[as] as typeof motion.div;
  const containerVariant: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: staggerDelay,
        delayChildren: 0.05,
      },
    },
  };

  return (
    <Component
      ref={ref}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={containerVariant}
      className={className}
    >
      {children}
    </Component>
  );
}

// ─────────────────────────────────────────────────────────
// <StaggerItem> — an individual child inside a StaggerContainer
// ─────────────────────────────────────────────────────────

const itemVariants: Record<string, Variants> = {
  fadeUp: {
    hidden: { opacity: 0, y: 28 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.55, ease: EASE_SOFT },
    },
  },
  fadeLeft: {
    hidden: { opacity: 0, x: -20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.55, ease: EASE_SOFT },
    },
  },
  scaleUp: {
    hidden: { opacity: 0, scale: 0.9, y: 12 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { duration: 0.5, ease: EASE_SOFT },
    },
  },
  borderSlide: {
    hidden: { opacity: 0, x: -14 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.6, ease: EASE_SOFT },
    },
  },
};

interface StaggerItemProps {
  children: ReactNode;
  preset?: "fadeUp" | "fadeLeft" | "scaleUp" | "borderSlide";
  className?: string;
  as?: "div" | "li";
}

export function StaggerItem({
  children,
  preset = "fadeUp",
  className,
  as = "div",
}: StaggerItemProps) {
  const Component = motion[as] as typeof motion.div;

  return (
    <Component variants={itemVariants[preset]} className={className}>
      {children}
    </Component>
  );
}

// ─────────────────────────────────────────────────────────
// <SectionHeading> — animated section title with line accent
// ─────────────────────────────────────────────────────────

interface SectionHeadingProps {
  children: ReactNode;
  className?: string;
}

export function SectionHeading({ children, className }: SectionHeadingProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });

  return (
    <div ref={ref} className={`relative overflow-hidden ${className || ""}`}>
      <motion.h2
        initial={{ opacity: 0, y: 16 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
        transition={{ duration: 0.5, ease: EASE_REVEAL }}
        className="font-medium text-primary/90 text-base"
      >
        {children}
      </motion.h2>
      <motion.div
        initial={{ scaleX: 0 }}
        animate={isInView ? { scaleX: 1 } : { scaleX: 0 }}
        transition={{ duration: 0.8, delay: 0.2, ease: EASE_SOFT }}
        className="h-px bg-primary/15 origin-left mt-2"
      />
    </div>
  );
}
