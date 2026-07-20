"use client";

import { CalendarClock } from "lucide-react";
import { useExpiryAlerts } from "@/hooks/usePharmacy";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { StatusPill } from "@/components/ui/StatusPill";
import { StatCard } from "@/components/ui/StatCard";
import { Alert } from "@/components/ui/Alert";
import { SectionLoader } from "@/components/ui/SectionLoader";
import { formatDate } from "@/lib/utils/format";
import type { ExpiryAlert } from "@/types/pharmacy";

export default function ExpiryPage() {
  const { data, isLoading } = useExpiryAlerts();
  const alerts = data ?? [];
  const expired = alerts.filter((a) => a.daysLeft < 0);
  const near = alerts.filter((a) => a.daysLeft >= 0);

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
  ];

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Expiry Management"
        subtitle="Near-expiry (≤30 days) and expired stock. Expired items are blocked from dispensing."
      />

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

          <Card>
            <CardHeader title="Expiry watchlist" />
            <DataTable columns={cols} rows={alerts} rowKey={(r) => r.batchNo} empty="Nothing expiring soon." />
          </Card>
        </div>
      )}
    </div>
  );
}
