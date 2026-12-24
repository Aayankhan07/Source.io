"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  const pathname = usePathname();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", pathname);
  }, [pathname]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-background px-6">
      <div className="bg-card shadow-soft rounded-2xl p-10 text-center max-w-md space-y-5 border border-border">
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">Error 404</p>
          <h1 className="text-3xl">This page doesn't exist</h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            The link may be outdated, or the page was moved. Your documents are safe.
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 pt-1">
          <Button hierarchy="primary" asChild>
            <Link href="/app/library">Open library</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}