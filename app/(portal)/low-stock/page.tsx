"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { useLowStock } from "@/hooks/usePharmacy";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { EmptyState } from "@/components/ui/EmptyState";
import { SectionLoader } from "@/components/ui/SectionLoader";
import type { LowStockItem } from "@/types/pharmacy";

export default function LowStockPage() {
  const { data, isLoading } = useLowStock();
  const [toast, setToast] = useState<string | null>(null);
  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 3000);
  };

  const cols: Column<LowStockItem>[] = [
    { header: "Drug", cell: (r) => <span className="font-medium">{r.drug}</span> },
    {
      header: "Current",
      cell: (r) => (
        <span className="font-semibold text-red-600">
          {r.current} {r.unit}
        </span>
      ),
    },
    { header: "Minimum", cell: (r) => `${r.minStock} ${r.unit}` },
    { header: "Reorder qty", cell: (r) => `${r.reorderQty} ${r.unit}` },
    {
      header: "",
      cell: (r) => (
        <Button
          className="px-3 py-1.5 text-xs"
          onClick={() => notify(`Reorder request for ${r.drug} (${r.reorderQty} ${r.unit}) raised (demo).`)}
        >
          Reorder
        </Button>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Low Stock Alerts"
        subtitle="Drugs below their minimum threshold. Reorder to clear the alert."
      />

      {toast && (
        <div className="mb-5">
          <Alert tone="info">{toast}</Alert>
        </div>
      )}

      {isLoading ? (
        <SectionLoader />
      ) : (data ?? []).length === 0 ? (
        <Card>
          <EmptyState icon={AlertTriangle} title="All stock is above threshold" />
        </Card>
      ) : (
        <Card>
          <CardHeader title={`${data?.length} item(s) below minimum`} />
          <DataTable columns={cols} rows={data ?? []} rowKey={(r) => r.drug} />
        </Card>
      )}
    </div>
  );
}
