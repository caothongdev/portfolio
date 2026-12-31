import {
  SectionHeading,
  StaggerContainer,
  StaggerItem,
  ScrollReveal,
} from "@/components/ui/scroll-reveal";

interface Capability {
  index: string;
  title: string;
  description: string;
  stack: string[];
}

const CAPABILITIES: Capability[] = [
  {
    index: "01",
    title: "Discord Bots",
    description: "Automation tools for communities with payment integration.",
    stack: ["Python", "Discord.py", "API"],
  },
  {
    index: "02",
    title: "Web Applications",
    description: "Modern, responsive websites with great UX.",
    stack: ["Next.js", "TypeScript", "Tailwind"],
  },
  {
    index: "03",
    title: "Content Creation",
    description: "Sharing the build-in-public journey and educational content.",
    stack: ["X/Twitter", "YouTube", "Writing"],
  },
];

const LEARNING_NOW = ["System Design", "Product Thinking", "IELTS 7.0"];

export function Skills({ data }: { data: Record<string, string[]> }) {
  return (
    <div id="skills" className="py-10">
      <SectionHeading>what I build.</SectionHeading>

      <StaggerContainer
        as="ul"
        className="flex flex-col gap-8 mt-4"
        staggerDelay={0.12}
      >
        {CAPABILITIES.map((item) => (
          <StaggerItem
            key={item.title}
            preset="borderSlide"
            as="li"
            className="cursor-target"
          >
            <div className="group pl-4 border-muted-foreground hover:border-primary border-l size-full transition-colors duration-300">
              <div className="grid sm:grid-cols-[2.25rem_1fr] gap-x-2">
                <span className="max-sm:hidden pt-1.5 text-muted-foreground/60 text-xs tabular-nums">
                  {item.index}
                </span>

                <div>
                  <p className="flex items-baseline gap-2 text-primary/90 text-lg">
                    <span className="sm:hidden text-muted-foreground/60 text-xs tabular-nums">
                      {item.index}
                    </span>
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-muted-foreground text-sm">
                    {item.description}
                  </p>
                  <ul className="flex flex-wrap items-center gap-2 mt-2">
                    {item.stack.map((tech) => (
                      <li
                        key={tech}
                        className="bg-muted px-2 py-1 rounded text-xs text-primary/80"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </StaggerItem>
        ))}
      </StaggerContainer>

      <ScrollReveal delay={0.1}>
        <div className="mt-10">
          <h3 className="font-medium text-primary/90 text-base">toolkit.</h3>
          <ul className="mt-3 border-t border-border/60">
            {Object.entries(data).map(([category, skills]) => (
              <li
                key={category}
                className="grid sm:grid-cols-[180px_1fr] gap-x-4 gap-y-0.5 py-2.5 border-b border-border/50"
              >
                <p className="text-primary/90 text-sm">{category}</p>
                <p className="text-muted-foreground text-sm">
                  {skills.join(" · ")}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </ScrollReveal>

      <ScrollReveal delay={0.15}>
        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1 mt-6 text-sm">
          <span className="text-primary/90">currently learning</span>
          <span className="text-muted-foreground/50">—</span>
          <span className="text-muted-foreground">
            {LEARNING_NOW.join(" · ")}
          </span>
        </p>
      </ScrollReveal>
    </div>
  );
}
