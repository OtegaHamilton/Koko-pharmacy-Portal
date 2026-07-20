"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronRight, Clock, Download, Printer, Search } from "lucide-react";
import { usePrescriptions } from "@/hooks/usePharmacy";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";
import { Tabs, useTabs } from "@/components/ui/Tabs";
import { SectionLoader } from "@/components/ui/SectionLoader";
import { cn } from "@/lib/utils/cn";
import type { Prescription } from "@/types/pharmacy";

const rank = { emergency: 0, urgent: 1, routine: 2 } as const;

function PrescriptionQueue() {
  const params = useSearchParams();
  const { data, isLoading } = usePrescriptions();
  const { active, setActive } = useTabs("all");
  const [q, setQ] = useState(params.get("q") ?? "");
  const [open, setOpen] = useState<Record<string, boolean>>({});

  const all = data ?? [];
  const byType = (t: string) => (t === "all" ? all : all.filter((p) => p.patientType === t));
  const filtered = byType(active).filter(
    (p) =>
      !q ||
      p.patientName.toLowerCase().includes(q.toLowerCase()) ||
      p.mrn.toLowerCase().includes(q.toLowerCase()),
  );

  // Group by patient (MRN), then order groups by highest priority / longest wait.
  const groupsMap = new Map<string, Prescription[]>();
  for (const p of filtered) {
    const arr = groupsMap.get(p.mrn) ?? [];
    arr.push(p);
    groupsMap.set(p.mrn, arr);
  }
  const groups = Array.from(groupsMap.entries())
    .map(([mrn, items]) => ({ mrn, items }))
    .sort((a, b) => {
      const pa = Math.min(...a.items.map((i) => rank[i.priority]));
      const pb = Math.min(...b.items.map((i) => rank[i.priority]));
      return pa - pb || Math.max(...b.items.map((i) => i.waitingMins)) - Math.max(...a.items.map((i) => i.waitingMins));
    });

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Prescription Queue"
        subtitle="E-prescriptions awaiting dispensing, grouped by patient. Emergencies first."
        action={
          <div className="flex gap-2 print:hidden">
            <Button variant="secondary" className="px-3 py-2 text-sm" onClick={() => window.print()}>
              <Printer className="h-4 w-4" /> Print
            </Button>
            <Button variant="secondary" className="px-3 py-2 text-sm" onClick={() => alert("Exported queue as Excel (demo).")}>
              <Download className="h-4 w-4" /> Export
            </Button>
          </div>
        }
      />

      <Card>
        <div className="border-b border-surface-border px-5 pt-3 print:hidden">
          <Tabs
            active={active}
            onChange={setActive}
            tabs={[
              { key: "all", label: "All", count: all.length },
              { key: "outpatient", label: "Outpatient", count: byType("outpatient").length },
              { key: "inpatient", label: "Inpatient", count: byType("inpatient").length },
              { key: "emergency", label: "Emergency", count: byType("emergency").length },
            ]}
          />
        </div>

        <div className="p-5">
          <div className="relative mb-4 print:hidden">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by patient name or MRN…"
              className="w-full rounded-lg border border-surface-border bg-surface-muted py-2 pl-9 pr-3 text-sm placeholder:text-ink-faint focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-ring/40"
            />
          </div>

          {isLoading ? (
            <SectionLoader />
          ) : groups.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-faint">Queue is clear.</p>
          ) : (
            <div className="space-y-2">
              {groups.map((g) => {
                const first = g.items[0];
                const pendingCount = g.items.filter((i) => i.status === "pending").length;
                const isOpen = open[g.mrn] ?? true;
                const hasControlled = g.items.some((i) => i.drugs.some((d) => d.controlled));
                const topPriority = g.items.reduce(
                  (acc, i) => (rank[i.priority] < rank[acc] ? i.priority : acc),
                  "routine" as Prescription["priority"],
                );
                return (
                  <div key={g.mrn} className="rounded-xl border border-surface-border">
                    <button
                      onClick={() => setOpen((s) => ({ ...s, [g.mrn]: !isOpen }))}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left"
                    >
                      <ChevronRight
                        className={cn("h-4 w-4 text-ink-faint transition-transform", isOpen && "rotate-90")}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-ink">
                          {first.patientName}{" "}
                          <span className="text-xs font-normal text-ink-faint">{g.mrn}</span>
                        </p>
                        <p className="text-xs text-ink-soft">
                          {g.items.length} prescription{g.items.length > 1 ? "s" : ""} ·{" "}
                          {pendingCount} pending
                        </p>
                      </div>
                      {hasControlled && <StatusPill status="Controlled" tone="red" />}
                      {topPriority !== "routine" && (
                        <StatusPill status={topPriority} tone={topPriority === "emergency" ? "red" : "amber"} />
                      )}
                      <StatusPill
                        status={first.patientType}
                        tone={first.patientType === "inpatient" ? "blue" : "gray"}
                      />
                    </button>

                    {isOpen && (
                      <div className="space-y-2 border-t border-surface-border p-3">
                        {g.items.map((p) => (
                          <Link
                            key={p.id}
                            href={`/prescriptions/${p.id}`}
                            className="block rounded-lg bg-surface-muted/50 p-3 hover:bg-surface-muted"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-medium text-ink">
                                {p.drugs.map((d) => d.name.split(" ")[0]).join(", ")}
                              </span>
                              <span className="font-mono text-xs text-ink-faint">{p.id}</span>
                            </div>
                            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-ink-faint">
                              <span>{p.prescriber}</span>
                              {p.ward && <span>{p.ward}</span>}
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3 w-3" /> {p.waitingMins} min
                              </span>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

export default function PrescriptionQueuePage() {
  return (
    <Suspense fallback={<SectionLoader />}>
      <PrescriptionQueue />
    </Suspense>
  );
}
