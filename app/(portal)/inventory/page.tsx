"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, Download, Plus, Printer, Search } from "lucide-react";
import { useDrugs } from "@/hooks/usePharmacy";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";
import { SectionLoader } from "@/components/ui/SectionLoader";
import { cn } from "@/lib/utils/cn";
import type { Drug } from "@/types/pharmacy";

type Status = "ok" | "low" | "out";
function stockStatus(d: Drug): Status {
  if (d.stock === 0) return "out";
  if (d.stock < d.minStock) return "low";
  return "ok";
}
function expiringSoon(d: Drug): boolean {
  const now = Date.now();
  return d.batches.some((b) => (new Date(b.expiry).getTime() - now) / 86400000 <= 30);
}

export default function InventoryPage() {
  const { data, isLoading } = useDrugs();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"all" | Status>("all");
  const [form, setForm] = useState("All");
  const [expOnly, setExpOnly] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const drugs = data ?? [];
  const forms = ["All", ...Array.from(new Set(drugs.map((d) => d.formulation)))];
  const counts = { ok: 0, low: 0, out: 0 };
  drugs.forEach((d) => (counts[stockStatus(d)] += 1));
  const lowOrOut = counts.low + counts.out;

  const rows = drugs.filter(
    (d) =>
      (status === "all" || stockStatus(d) === status) &&
      (form === "All" || d.formulation === form) &&
      (!expOnly || expiringSoon(d)) &&
      (!q ||
        d.name.toLowerCase().includes(q.toLowerCase()) ||
        d.generic.toLowerCase().includes(q.toLowerCase())),
  );

  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 3000);
  };

  const pills: { key: "all" | Status; label: string; n: number }[] = [
    { key: "all", label: "All", n: drugs.length },
    { key: "ok", label: "OK", n: counts.ok },
    { key: "low", label: "Low", n: counts.low },
    { key: "out", label: "Out", n: counts.out },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Drug Inventory"
        subtitle="Real-time stock levels, batches, and reorder thresholds."
      />

      {lowOrOut > 0 && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="flex items-center gap-2 text-sm text-amber-800">
            <AlertTriangle className="h-4 w-4" />
            <strong>{lowOrOut}</strong> drug(s) at or below reorder level — reorder soon.
          </p>
          <Button
            className="bg-amber-500 px-3 py-1.5 text-xs hover:bg-amber-600 focus-visible:ring-amber-300"
            onClick={() => setStatus("low")}
          >
            Review drug stock
          </Button>
        </div>
      )}

      {toast && (
        <div className="mb-4">
          <Alert tone="success">{toast}</Alert>
        </div>
      )}

      {/* Controls */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, form, strength…"
            className="w-full rounded-lg border border-surface-border bg-white py-2 pl-9 pr-3 text-sm placeholder:text-ink-faint focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-ring/40"
          />
        </div>
        <div className="flex gap-1.5">
          {pills.map((p) => (
            <button
              key={p.key}
              onClick={() => setStatus(p.key)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium",
                status === p.key ? "bg-brand text-white" : "bg-white text-ink-soft hover:bg-surface-muted",
              )}
            >
              {p.label} {p.n}
            </button>
          ))}
        </div>
        <select
          value={form}
          onChange={(e) => setForm(e.target.value)}
          className="rounded-lg border border-surface-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-ring/40"
        >
          {forms.map((f) => (
            <option key={f}>{f === "All" ? "All Forms" : f}</option>
          ))}
        </select>
        <label className="flex items-center gap-1.5 text-sm text-ink-soft">
          <input type="checkbox" checked={expOnly} onChange={(e) => setExpOnly(e.target.checked)} />
          Expiring soon
        </label>
        <div className="ml-auto flex gap-2">
          <Button variant="secondary" className="px-3 py-2 text-sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Print
          </Button>
          <Button variant="secondary" className="px-3 py-2 text-sm" onClick={() => notify("Exported drug stock as Excel (demo).")}>
            <Download className="h-4 w-4" /> Export
          </Button>
          <Button className="px-3 py-2 text-sm" onClick={() => setAddOpen((v) => !v)}>
            <Plus className="h-4 w-4" /> Add Stock
          </Button>
        </div>
      </div>

      {addOpen && <AddStockPanel drugs={drugs} onDone={(m) => { setAddOpen(false); notify(m); }} />}

      {isLoading ? (
        <SectionLoader />
      ) : (
        <Card>
          <CardHeader title={`${rows.length} drug(s)`} />
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-surface-border bg-surface-muted/60 text-xs uppercase tracking-wide text-ink-faint">
                  <th className="px-5 py-3">Drug name</th>
                  <th className="px-5 py-3">Form</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Batches</th>
                  <th className="px-5 py-3">Total stock</th>
                  <th className="px-5 py-3">Reorder</th>
                  <th className="px-5 py-3">Max</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((d) => {
                  const st = stockStatus(d);
                  return (
                    <tr
                      key={d.id}
                      className="border-b border-surface-border last:border-0 hover:bg-surface-muted/40"
                    >
                      <td className="px-5 py-3.5">
                        <Link href={`/inventory/${d.id}`} className="font-medium text-ink hover:text-brand">
                          {d.generic}
                        </Link>
                        <span className="ml-2 text-xs text-ink-faint">{d.name}</span>
                        {d.controlled && (
                          <span className="ml-2">
                            <StatusPill status="Controlled" tone="red" />
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-ink-soft">{d.formulation}</td>
                      <td className="px-5 py-3.5 text-ink-soft">{d.category}</td>
                      <td className="px-5 py-3.5">{d.batches.length}</td>
                      <td className={cn("px-5 py-3.5 font-semibold", st !== "ok" && "text-red-600")}>
                        {d.stock} {d.unit}
                      </td>
                      <td className="px-5 py-3.5 text-ink-soft">{d.minStock}</td>
                      <td className="px-5 py-3.5 text-ink-soft">{d.maxStock}</td>
                      <td className="px-5 py-3.5">
                        <StatusPill
                          status={st === "ok" ? "OK" : st === "low" ? "Low" : "Out"}
                          tone={st === "ok" ? "green" : st === "low" ? "amber" : "red"}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

function AddStockPanel({
  drugs,
  onDone,
}: {
  drugs: Drug[];
  onDone: (msg: string) => void;
}) {
  const [drug, setDrug] = useState("");
  const [batch, setBatch] = useState("");
  const [expiry, setExpiry] = useState("");
  const [qty, setQty] = useState("");
  const [grn, setGrn] = useState("");

  const submit = () => {
    if (!drug || !batch || !qty) return;
    const name = drugs.find((d) => d.id === drug)?.generic ?? drug;
    onDone(`Received ${qty} of ${name} (batch ${batch}${grn ? `, GRN ${grn}` : ""}) — stock updated (demo).`);
  };

  return (
    <Card className="mb-4">
      <CardHeader title="Add stock (goods received)" />
      <CardBody>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-soft">Drug</label>
            <select
              value={drug}
              onChange={(e) => setDrug(e.target.value)}
              className="w-full rounded-lg border border-surface-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-ring/40"
            >
              <option value="">Select…</option>
              {drugs.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.generic}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-soft">Batch no.</label>
            <Input value={batch} onChange={(e) => setBatch(e.target.value)} placeholder="e.g. AMX-2506" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-soft">Expiry</label>
            <Input type="date" value={expiry} onChange={(e) => setExpiry(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-soft">Quantity</label>
            <Input value={qty} onChange={(e) => setQty(e.target.value)} inputMode="numeric" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-soft">GRN / supplier ref</label>
            <Input value={grn} onChange={(e) => setGrn(e.target.value)} placeholder="Optional" />
          </div>
          <div className="flex items-end">
            <Button fullWidth onClick={submit}>
              Receive stock
            </Button>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
