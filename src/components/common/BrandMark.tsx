import { cn } from "@/lib/utils";

/** The Source.io box emblem. Used everywhere the brand appears without its wordmark. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground", className)}
    >
      <svg viewBox="0 0 24 24" fill="none" className="size-[55%]">
        <rect x="3.5" y="3.5" width="17" height="17" rx="3.5" stroke="currentColor" strokeWidth="2.2" />
        <rect x="8" y="8" width="8" height="8" rx="1.5" fill="currentColor" />
      </svg>
    </span>
  );
}
