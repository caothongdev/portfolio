import { ScrollReveal, SectionHeading } from "@/components/ui/scroll-reveal";

export function AboutMe({ data }: { data: Record<string, string> }) {
  return (
    <div id="aboutme" className="py-10">
      <SectionHeading>about me.</SectionHeading>

      <ScrollReveal delay={0.15} duration={0.6}>
        <p className="flex flex-col gap-2 mt-4 font-normal text-muted-foreground text-base text-justify">
          <span>
            {data.INTRO}{" "}
            <span className="hidden sm:inline">{data.EXPERTISE}</span>
          </span>
        </p>
      </ScrollReveal>
    </div>
  );
}
