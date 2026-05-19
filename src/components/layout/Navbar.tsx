"use client";

import { Library } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed top-4 left-0 right-0 z-50 flex justify-center px-4">
      <nav
        className={cn(
          "flex h-14 items-center gap-3 rounded-full px-5",
          "bg-background/80 backdrop-blur-xl border border-border/40",
          "transition-shadow duration-300",
          scrolled ? "shadow-xl" : "shadow-lg",
        )}
        aria-label="Shelf navigation"
      >
        <div className="flex items-center gap-2.5">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-foreground text-background">
            <Library size={14} strokeWidth={2.5} />
          </span>
          <span className="text-[15px] font-semibold tracking-tight">shelf</span>
        </div>
        <span className="hidden sm:inline-block text-[11px] uppercase tracking-widest text-muted-foreground/80 ml-2">
          your second brain
        </span>
      </nav>
    </header>
  );
};
