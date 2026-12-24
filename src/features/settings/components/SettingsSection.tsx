import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A titled group of settings. */
export function SettingsSection({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="rounded-2xl bg-card shadow-soft border border-border p-5 sm:p-7">
      <div className="flex flex-col items-start sm:flex-row sm:justify-between gap-4 mb-5">
        <div>
          <h2 id={id} className="text-xl">{title}</h2>
          {description && <p className="text-sm text-muted-foreground mt-1 max-w-prose">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Rows separated by hairlines. */
export function SettingsRows({ children }: { children: ReactNode }) {
  return <div className="divide-y divide-border border-y border-border">{children}</div>;
}

/** One setting. Renders as a label so the whole row toggles its control. */
export function SettingsRow({
  label,
  description,
  icon,
  children,
  className,
}: {
  label: string;
  description?: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("flex items-center gap-4 py-3.5 cursor-pointer", className)}>
      {icon}
      <span className="flex-1 min-w-0">
        <span className="block text-sm font-medium">{label}</span>
        {description && <span className="block text-sm text-muted-foreground">{description}</span>}
      </span>
      {children}
    </label>
  );
}

/** A single choice from a few options. */
export function ChoiceGroup<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T | undefined;
  options: { id: T; label: string; hint?: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={cn(
            o.hint && "w-full sm:w-auto",
            "px-4 py-2.5 rounded-md border text-left text-sm transition-colors",
            value === o.id ? "border-foreground ring-1 ring-foreground" : "border-border-strong/60 hover:border-border-strong",
          )}
        >
          <span className="block font-medium">{o.label}</span>
          {o.hint && <span className="block text-muted-foreground mt-0.5">{o.hint}</span>}
        </button>
      ))}
    </div>
  );
}
