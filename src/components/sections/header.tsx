"use client";

import { Github, Linkedin, Mail, Youtube, Facebook, Instagram, Video } from "lucide-react";
import { MovingElement } from "../navbar";
import Image from "next/image";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";

// Custom X (Twitter) icon
const XIcon = () => (
  <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);
const TikTokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className || "w-5 h-5"} fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
  </svg>
);

export function Header({ data }: { data: Record<string, string> }) {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });
  
  const handleChange = (url: string) => {
    window.open(url, "_blank");
  };

  const ease: [number, number, number, number] = [0.25, 0.1, 0.25, 1.0];

  return (
    <section ref={ref} className="pt-12">
      <div className="flex flex-col md:flex-row items-start md:items-center gap-8">
        {/* Avatar with invert color effect */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8, rotate: -6 }}
          animate={isInView ? { opacity: 1, scale: 1, rotate: 0 } : {}}
          transition={{ duration: 0.7, ease }}
          className="relative w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden border-4 border-primary/20 shadow-xl"
        >
          <Image
            src="/images/avatar.png"
            alt={data.NAME || "Avatar"}
            fill
            className="object-cover dark:invert"
            quality={100}
            priority
            sizes="(max-width: 768px) 128px, 160px"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.2, ease }}
          className="flex-1 space-y-2"
        >
          <p className="font-normal text-muted-foreground text-base">
            hi there👋, I&apos;m
          </p>

          <div>
            <h1 className="font-bold text-primary/90 text-4xl tracking-tight">
              {data.NAME}
            </h1>
            <h2 className="flex flex-col gap-0 font-normal text-primary/90 text-base">
              <p>
                {data.AGE}, {data.PRONOUN}
              </p>
              <p>{data.HEADLINE}</p>
            </h2>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.4, ease }}
            className="flex items-center gap-4 text-sm flex-wrap"
          >
            {/* Primary CTA - X/Twitter */}
            <button
              onClick={() => handleChange(data.X)}
              className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-full font-medium text-sm transition-all hover:scale-105"
            >
              <XIcon />
              <span>Follow my journey</span>
            </button>
            
            {/* Other social links */}
            <div className="flex gap-2">
              <MovingElement
                change={() => handleChange(data.EMAIL)}
                ariaLabel="Email"
              >
                <Mail />
              </MovingElement>
              <MovingElement
                change={() => handleChange(data.GITHUB)}
                ariaLabel="Github"
              >
                <Github />
              </MovingElement>
              <MovingElement
                change={() => handleChange(data.LINKEDIN)}
                ariaLabel="Linkedin"
              >
                <Linkedin />
              </MovingElement>
              <MovingElement
                change={() => handleChange(data.YOUTUBE)}
                ariaLabel="YouTube"
              >
                <Youtube />
              </MovingElement>
              <MovingElement
                change={() => handleChange(data.FACEBOOK)}
                ariaLabel="Facebook"
              >
                <Facebook />
              </MovingElement>
              <MovingElement
                change={() => handleChange(data.INSTAGRAM)}
                ariaLabel="Instagram"
              >
                <Instagram />
              </MovingElement>
              <MovingElement
                change={() => handleChange(data.TIKTOK)}
                ariaLabel="TikTok"
              >
                <TikTokIcon />
              </MovingElement>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
