"use client";

import { useState } from "react";
import { DATA } from "@/app/data";
import {
  AboutMe,
  Blogs,
  Books,
  Contact,
  Experience,
  Footer,
  Header,
  Navbar,
  Projects,
  Skills,
} from "@/components/sections";
import GridPattern from "@/components/ui/grid-pattern";
import TargetCursor from "@/components/ui/target-cursor";
import { MusicPlayer } from "@/components/ui/music-player";
import { Music } from "lucide-react";
import useMobileDetection from "@/hooks/use-mobile";

export default function Page() {
  const checkMobile = useMobileDetection();
  const [showMusicPlayer, setShowMusicPlayer] = useState(false);

  return (
    <div className="mx-auto px-4 pt-6 sm:pt-12 w-full lg:w-2/3 xl:w-1/2 text-foreground">
      <Navbar />

      <GridPattern
        width={30}
        height={30}
        x={-1}
        y={-1}
        className="[mask-image:linear-gradient(to_bottom_right,white,transparent,transparent)]"
      />

      <main className="px-4 min-h-lvh">
        <Header data={DATA.HEADER} />
        <AboutMe data={DATA.ABOUT_ME} />
        <Experience data={DATA.EXPERIENCE} />
        <Projects data={DATA.PROJECTS} />
        <Blogs data={DATA.BLOGS} />
        <Books />
        <Skills data={DATA.SKILLS} />
        <Contact data={DATA.HEADER} />
        <Footer />
      </main>

      {!checkMobile && <TargetCursor spinDuration={2} hideDefaultCursor />}
      
      {/* Music Player Toggle Button */}

      <button
        onClick={() => setShowMusicPlayer(!showMusicPlayer)}
        className="fixed bottom-4 right-4 p-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full shadow-lg transition-all z-50 hover:scale-110"
        aria-label="Toggle music player"
      >
        <Music className="w-5 h-5" />
      </button>

      <MusicPlayer 
        isVisible={showMusicPlayer}
        onClose={() => setShowMusicPlayer(false)}
      />
    </div>
  );
}
