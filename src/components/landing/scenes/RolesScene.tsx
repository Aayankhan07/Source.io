"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ROLE_ICONS, ROLE_ORDER, STUDY_TOOLS } from "@/features/settings/studyTools";
import { cn } from "@/lib/utils";
import { ROLE_METADATA, ROLE_PRESETS, type UserRole } from "@/types/customization";
import { CONTAINER, HEADING, LEAD, SECTION } from "../layout";
import { Reveal } from "./primitives";
import { ROLE_EXAMPLES } from "./sample";

/** What the role sets, read from the same defaults the app uses. */
function RoleSettings({ role }: { role: UserRole }) {
  const preset = ROLE_PRESETS[role];
  const example = ROLE_EXAMPLES[role];
  return (
    <dl className="space-y-6">
      <div>
        <dt className="text-sm text-muted-foreground">You add</dt>
        <dd className="mt-1 text-lg font-medium">{example.add}</dd>
      </div>
      <div>
        <dt className="text-sm text-muted-foreground">You get</dt>
        <dd className="mt-1 text-lg font-medium">{example.get}</dd>
      </div>
      <div>
        <dt className="text-sm text-muted-foreground">Depth, {preset.rigorLevel} of 5</dt>
        <dd aria-hidden="true" className="mt-2.5 flex gap-1.5">
          {[1, 2, 3, 4, 5].map((n) => (
            <span key={n} className={cn("h-1.5 flex-1 rounded-full", n <= preset.rigorLevel ? "bg-primary" : "bg-accent")} />
          ))}
        </dd>
      </div>
      <div>
        <dt className="text-sm text-muted-foreground">Tools turned on</dt>
        <dd className="mt-2">
          <ul className="flex flex-wrap gap-2">
            {STUDY_TOOLS.filter((t) => preset.enabledModes.includes(t.id)).map((t) => (
              <li key={t.id} className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-sm">
                <t.icon className="size-4 text-muted-foreground" aria-hidden="true" />
                {t.label}
              </li>
            ))}
          </ul>
        </dd>
      </div>
    </dl>
  );
}

/** Pick a role and see the same page written for it. */
export function RolesScene() {
  return (
    <section id="personas" aria-label="Made for how you study" className={cn(CONTAINER, SECTION)}>
      <Reveal>
        <h2 className={HEADING}>Made for how you study</h2>
        <p className={LEAD}>Pick who you are and see the same page change. In the app you can adjust any of it later.</p>
      </Reveal>
      <Tabs defaultValue="undergrad" className="mt-8">
        <TabsList aria-label="Who you are" className="h-auto flex-wrap justify-start gap-2 bg-transparent p-0">
          {ROLE_ORDER.map((role) => {
            const Icon = ROLE_ICONS[role];
            return (
              <TabsTrigger
                key={role}
                value={role}
                className="h-11 gap-2 rounded-full border border-border bg-card px-4 text-foreground hover:border-border-strong data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                <Icon className="size-4" aria-hidden="true" />
                {ROLE_METADATA[role].label}
              </TabsTrigger>
            );
          })}
        </TabsList>
        {ROLE_ORDER.map((role) => {
          const example = ROLE_EXAMPLES[role];
          return (
            <TabsContent key={role} value={role} className="mt-5">
              <div className="grid overflow-hidden rounded-2xl border border-border bg-card shadow-soft lg:min-h-[29rem] lg:grid-cols-[1fr_1.25fr]">
                <div className="p-6 sm:p-9">
                  <RoleSettings role={role} />
                </div>
                <div className="flex flex-col justify-center border-t border-border bg-background p-5 sm:p-9 lg:border-l lg:border-t-0">
                  <div className="animate-fade-in rounded-lg border border-border bg-card p-5 sm:p-7 shadow-soft">
                    <p className="font-serif text-2xl font-semibold">Decoherence</p>
                    <dl className="mt-4 space-y-4">
                      {example.notes.map((n) => (
                        <div key={n.label}>
                          <dt className="text-sm font-semibold">{n.label}</dt>
                          <dd className="mt-0.5 font-serif text-base sm:text-lg leading-relaxed">
                            {n.text}
                            {n.ref && <span className="citation-chip">{n.ref}</span>}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground">An example, written from the quantum computing sample.</p>
                </div>
              </div>
            </TabsContent>
          );
        })}
      </Tabs>
    </section>
  );
}
