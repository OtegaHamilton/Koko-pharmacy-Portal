"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useDrug } from "@/hooks/usePharmacy";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { SectionLoader } from "@/components/ui/SectionLoader";
import { formatDate } from "@/lib/utils/format";
import type { Batch, StockMovement } from "@/types/pharmacy";

export default function DrugDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: d, isLoading } = useDrug(id);
  const [toast, setToast] = useState<string | null>(null);
  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 3000);
  };

  if (isLoading) return <SectionLoader />;
  if (!d)
    return (
      <div className="mx-auto max-w-3xl">
        <Alert tone="error">Drug not found.</Alert>
      </div>
    );

  const batchCols: Column<Batch>[] = [
    { header: "Batch", cell: (b) => <span className="font-mono text-xs">{b.batchNo}</span> },
    { header: "Expiry", cell: (b) => formatDate(b.expiry) },
    { header: "Quantity", cell: (b) => b.quantity },
    {
      header: "Status",
      cell: (b) => {
        const days = Math.round((new Date(b.expiry).getTime() - Date.now()) / 86400000);
        return days < 0 ? (
          <StatusPill status="Expired" tone="red" />
        ) : days <= 30 ? (
          <StatusPill status={`${days}d left`} tone="amber" />
        ) : (
          <StatusPill status="In date" tone="green" />
        );
      },
    },
  ];
  const moveCols: Column<StockMovement>[] = [
    { header: "Type", cell: (m) => <span className="capitalize">{m.type}</span> },
    { header: "Qty", cell: (m) => m.qty },
    { header: "Date", cell: (m) => formatDate(m.date) },
    { header: "Reference", cell: (m) => <span className="font-mono text-xs">{m.reference}</span> },
  ];

  const low = d.stock < d.minStock;

  return (
    <div className="mx-auto max-w-4xl">
      <Link
        href="/inventory"
        className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:text-brand-hover"
      >
        <ArrowLeft className="h-4 w-4" /> Back to inventory
      </Link>

      <PageHeader
        title={d.generic}
        subtitle={`${d.name} · ${d.category} · ${d.formulation}`}
        action={
          <Button variant="secondary" onClick={() => notify("Flagged for reorder (demo).")}>
            Flag for reorder
          </Button>
        }
      />

      {toast && (
        <div className="mb-5">
          <Alert tone="info">{toast}</Alert>
        </div>
      )}

      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <Card className="p-4">
          <p className="text-xs text-ink-soft">Current stock</p>
          <p className={`mt-1 text-2xl font-bold ${low ? "text-red-600" : "text-ink"}`}>
            {d.stock}
          </p>
          <p className="text-xs text-ink-faint">{d.unit}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-ink-soft">Minimum</p>
          <p className="mt-1 text-2xl font-bold text-ink">{d.minStock}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-ink-soft">Maximum</p>
          <p className="mt-1 text-2xl font-bold text-ink">{d.maxStock}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-ink-soft">Reorder qty</p>
          <p className="mt-1 text-2xl font-bold text-ink">{d.reorderQty}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-ink-soft">Location</p>
          <p className="mt-1 text-lg font-semibold capitalize text-ink">{d.location}</p>
          {d.controlled && <StatusPill status="Controlled" tone="red" />}
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader title="Batches" />
        <DataTable columns={batchCols} rows={d.batches} rowKey={(b) => b.batchNo} />
      </Card>

      <Card>
        <CardHeader title="Stock movement history" />
        <DataTable columns={moveCols} rows={d.movements} rowKey={(m) => m.id} />
      </Card>
    </div>
  );
}
