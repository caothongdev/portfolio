import { ArrowUp } from "lucide-react";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

export function Footer() {
  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  return (
    <ScrollReveal>
      <div className="flex max-md:flex-col justify-between items-center max-md:gap-2 mb-6 py-10 border-gray-800 border-t">
        <p className="text-muted-foreground text-base text-center">
         Thanks for visiting my portfolio!
        </p>
        <button
          className="flex items-center gap-2 w-fit text-muted-foreground text-base cursor-pointer"
          onClick={scrollToTop}
        >
          Go to top
          <ArrowUp size={20} />
        </button>
      </div>
    </ScrollReveal>
  );
}
