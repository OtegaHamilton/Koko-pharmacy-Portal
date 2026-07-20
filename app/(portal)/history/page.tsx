"use client";

import { useState } from "react";
import { ChevronRight, Download, Printer, Search } from "lucide-react";
import { useDispensingHistory } from "@/hooks/usePharmacy";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";
import { SectionLoader } from "@/components/ui/SectionLoader";
import { cn } from "@/lib/utils/cn";
import type { DispensingRecord } from "@/types/pharmacy";

export default function HistoryPage() {
  const { data, isLoading } = useDispensingHistory();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState<string | null>(null);
  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 2500);
  };

  const records = (data ?? []).filter(
    (r) =>
      !q ||
      r.patientName.toLowerCase().includes(q.toLowerCase()) ||
      r.drug.toLowerCase().includes(q.toLowerCase()) ||
      r.mrn.toLowerCase().includes(q.toLowerCase()),
  );

  const map = new Map<string, DispensingRecord[]>();
  for (const r of records) {
    const arr = map.get(r.mrn) ?? [];
    arr.push(r);
    map.set(r.mrn, arr);
  }
  const groups = Array.from(map.entries()).map(([mrn, items]) => ({ mrn, items }));

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Dispensing History"
        subtitle="Audit trail of dispensing events, grouped by patient."
        action={
          <div className="flex gap-2 print:hidden">
            <Button variant="secondary" className="px-3 py-2 text-sm" onClick={() => window.print()}>
              <Printer className="h-4 w-4" /> Print all
            </Button>
            <Button variant="secondary" className="px-3 py-2 text-sm" onClick={() => notify("Exported history as Excel (demo).")}>
              <Download className="h-4 w-4" /> Export
            </Button>
          </div>
        }
      />

      {toast && (
        <div className="mb-4 print:hidden">
          <div className="rounded-xl border border-brand-ring/40 bg-brand-light px-4 py-2.5 text-sm text-navy">
            {toast}
          </div>
        </div>
      )}

      <div className="relative mb-4 print:hidden">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by patient, MRN, or drug…"
          className="w-full rounded-lg border border-surface-border bg-white py-2.5 pl-9 pr-3 text-sm placeholder:text-ink-faint focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-ring/40"
        />
      </div>

      {isLoading ? (
        <SectionLoader />
      ) : (
        <div className="space-y-2">
          {groups.map((g) => {
            const first = g.items[0];
            const isOpen = open[g.mrn] ?? true;
            const dates = g.items.map((i) => i.date.slice(0, 10)).sort();
            const range =
              dates[0] === dates[dates.length - 1]
                ? dates[0]
                : `${dates[0]} → ${dates[dates.length - 1]}`;
            return (
              <Card key={g.mrn} className="overflow-hidden">
                <div className="flex items-center gap-3 px-4 py-3">
                  <button
                    onClick={() => setOpen((s) => ({ ...s, [g.mrn]: !isOpen }))}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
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
                        {g.items.length} dispense{g.items.length > 1 ? "s" : ""} · {range}
                      </p>
                    </div>
                  </button>
                  <Button
                    variant="secondary"
                    className="px-2.5 py-1.5 text-xs print:hidden"
                    onClick={() => notify(`Printing ${first.patientName}'s dispensing record (demo).`)}
                  >
                    <Printer className="h-3.5 w-3.5" /> Print patient
                  </Button>
                </div>

                {isOpen && (
                  <div className="overflow-x-auto border-t border-surface-border">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="bg-surface-muted/60 text-xs uppercase tracking-wide text-ink-faint">
                          <th className="px-5 py-2.5">Date</th>
                          <th className="px-5 py-2.5">Drug</th>
                          <th className="px-5 py-2.5">Qty</th>
                          <th className="px-5 py-2.5">Batch</th>
                          <th className="px-5 py-2.5">Pharmacist</th>
                          <th className="px-5 py-2.5">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {g.items.map((r) => (
                          <tr key={r.id} className="border-t border-surface-border">
                            <td className="whitespace-nowrap px-5 py-2.5">{r.date}</td>
                            <td className="px-5 py-2.5 font-medium text-ink">{r.drug}</td>
                            <td className="px-5 py-2.5">{r.quantity}</td>
                            <td className="px-5 py-2.5 font-mono text-xs">{r.batchNo}</td>
                            <td className="px-5 py-2.5">{r.pharmacist}</td>
                            <td className="px-5 py-2.5">
                              <StatusPill status={r.status} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
