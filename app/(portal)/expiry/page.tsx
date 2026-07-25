"use client";

import { useState } from "react";
import { CalendarClock, PackageX, Trash2 } from "lucide-react";
import { useExpiryAlerts } from "@/hooks/usePharmacy";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { StatusPill } from "@/components/ui/StatusPill";
import { StatCard } from "@/components/ui/StatCard";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { SectionLoader } from "@/components/ui/SectionLoader";
import { formatDate } from "@/lib/utils/format";
import type { ExpiryAlert } from "@/types/pharmacy";

const REASONS = ["Expired", "Damaged packaging", "Recalled by manufacturer", "Other"];

interface QuarantineEntry {
  batchNo: string;
  drug: string;
  quantity: number;
  reason: string;
  disposedBy: string;
  at: string;
  disposed: boolean;
}

export default function ExpiryPage() {
  const { data, isLoading } = useExpiryAlerts();
  const [quarantined, setQuarantined] = useState<Record<string, QuarantineEntry>>({});
  const [formFor, setFormFor] = useState<string | null>(null);
  const [reason, setReason] = useState(REASONS[0]);
  const [disposedBy, setDisposedBy] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 3000);
  };

  const alerts = (data ?? []).filter((a) => !quarantined[a.batchNo]);
  const expired = alerts.filter((a) => a.daysLeft < 0);
  const near = alerts.filter((a) => a.daysLeft >= 0);
  const log = Object.values(quarantined);

  const submitQuarantine = (a: ExpiryAlert) => {
    if (!disposedBy.trim()) return;
    setQuarantined((q) => ({
      ...q,
      [a.batchNo]: {
        batchNo: a.batchNo,
        drug: a.drug,
        quantity: a.quantity,
        reason,
        disposedBy: disposedBy.trim(),
        at: new Date().toLocaleString("en-GB"),
        disposed: false,
      },
    }));
    notify(`${a.drug} (batch ${a.batchNo}) quarantined — pending disposal.`);
    setFormFor(null);
    setDisposedBy("");
    setReason(REASONS[0]);
  };

  const confirmDisposal = (batchNo: string) => {
    setQuarantined((q) => ({ ...q, [batchNo]: { ...q[batchNo], disposed: true } }));
    notify(`Disposal confirmed for batch ${batchNo}.`);
  };

  const cols: Column<ExpiryAlert>[] = [
    { header: "Drug", cell: (r) => <span className="font-medium">{r.drug}</span> },
    { header: "Batch", cell: (r) => <span className="font-mono text-xs">{r.batchNo}</span> },
    { header: "Expiry", cell: (r) => formatDate(r.expiry) },
    { header: "Quantity", cell: (r) => r.quantity },
    {
      header: "Status",
      cell: (r) =>
        r.daysLeft < 0 ? (
          <StatusPill status={`Expired ${Math.abs(r.daysLeft)}d ago`} tone="red" />
        ) : (
          <StatusPill status={`${r.daysLeft}d left`} tone="amber" />
        ),
    },
    {
      header: "",
      cell: (r) =>
        r.daysLeft < 0 ? (
          <Button variant="secondary" className="px-2.5 py-1.5 text-xs" onClick={() => setFormFor(r.batchNo)}>
            <PackageX className="h-3.5 w-3.5" /> Quarantine
          </Button>
        ) : null,
    },
  ];

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Expiry Management"
        subtitle="Near-expiry (≤30 days) and expired stock. Expired items are blocked from dispensing."
      />

      {toast && (
        <div className="mb-4">
          <Alert tone="success">{toast}</Alert>
        </div>
      )}

      {isLoading ? (
        <SectionLoader />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <StatCard label="Near-expiry batches" value={near.length} icon={CalendarClock} tone="amber" />
            <StatCard label="Expired batches" value={expired.length} icon={CalendarClock} tone="red" />
          </div>

          {expired.length > 0 && (
            <Alert tone="error" title="Expired stock present">
              {expired.length} batch(es) are expired and automatically blocked from
              dispensing. Quarantine and log for disposal.
            </Alert>
          )}

          {formFor && (
            <Card>
              <CardHeader title={`Quarantine batch ${formFor}`} />
              <CardBody>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-ink-soft">Reason</label>
                    <select
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="w-full rounded-lg border border-surface-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-ring/40"
                    >
                      {REASONS.map((r) => (
                        <option key={r}>{r}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-ink-soft">Disposed by</label>
                    <Input value={disposedBy} onChange={(e) => setDisposedBy(e.target.value)} placeholder="Your name" />
                  </div>
                  <div className="flex items-end gap-2">
                    <Button
                      onClick={() => {
                        const a = (data ?? []).find((x) => x.batchNo === formFor);
                        if (a) submitQuarantine(a);
                      }}
                      disabled={!disposedBy.trim()}
                    >
                      Confirm quarantine
                    </Button>
                    <Button variant="secondary" onClick={() => setFormFor(null)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              </CardBody>
            </Card>
          )}

          <Card>
            <CardHeader title="Expiry watchlist" />
            <DataTable columns={cols} rows={alerts} rowKey={(r) => r.batchNo} empty="Nothing expiring soon." />
          </Card>

          {log.length > 0 && (
            <Card>
              <CardHeader title={`Disposal log (${log.length})`} />
              <CardBody className="space-y-2">
                {log.map((entry) => (
                  <div
                    key={entry.batchNo}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-surface-border p-3"
                  >
                    <div>
                      <p className="font-medium text-ink">
                        {entry.drug} <span className="font-mono text-xs text-ink-faint">{entry.batchNo}</span>
                      </p>
                      <p className="text-sm text-ink-soft">
                        {entry.quantity} units · {entry.reason} · disposed by {entry.disposedBy}
                      </p>
                      <p className="text-xs text-ink-faint">{entry.at}</p>
                    </div>
                    {entry.disposed ? (
                      <StatusPill status="Disposed" tone="green" />
                    ) : (
                      <Button
                        variant="secondary"
                        className="px-2.5 py-1.5 text-xs"
                        onClick={() => confirmDisposal(entry.batchNo)}
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Confirm disposal
                      </Button>
                    )}
                  </div>
                ))}
              </CardBody>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
