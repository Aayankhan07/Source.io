"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { motion, useScroll } from "motion/react";
import { BrandMark } from "@/components/common/BrandMark";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/context/AuthContext";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#modes", label: "Study tools" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#faq", label: "Questions" },
  { href: "/demo", label: "Samples" },
];

export function LandingHeader() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200",
        scrolled || open ? "bg-background border-border" : "border-transparent",
      )}
    >
      <div className="max-w-6xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandMark className="size-8" />
          <span className="font-display font-semibold text-lg">Source.io</span>
        </Link>
        <nav aria-label="Main" className="hidden lg:flex items-center gap-7 text-sm">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="py-2 text-muted-foreground hover:text-foreground transition-colors">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <Button asChild hierarchy="primary" size="lg"><Link href="/app">Open library</Link></Button>
          ) : (
            <>
              <Button asChild hierarchy="tertiary-gray" size="lg" className="hidden sm:inline-flex">
                <Link href="/auth?mode=signin">Sign in</Link>
              </Button>
              <Button asChild hierarchy="primary" size="lg"><Link href="/auth?mode=signup">Start free</Link></Button>
            </>
          )}
          <Button
            hierarchy="tertiary-gray"
            className="lg:hidden size-10 p-0"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="landing-menu"
          >
            {open ? <X className="!size-5" /> : <Menu className="!size-5" />}
          </Button>
        </div>
      </div>

      {open && (
        <nav id="landing-menu" aria-label="Menu" className="lg:hidden border-t border-border px-4 py-3 bg-background">
          {[...LINKS, ...(user ? [] : [{ href: "/auth?mode=signin", label: "Sign in" }])].map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="block py-3 text-lg border-b border-border last:border-0">
              {l.label}
            </a>
          ))}
        </nav>
      )}

      {/* Reading position: one of the highlighter's three jobs. */}
      <motion.div aria-hidden="true" style={{ scaleX: scrollYProgress }} className="absolute inset-x-0 -bottom-px h-[3px] origin-left bg-highlight" />
    </header>
  );
}
