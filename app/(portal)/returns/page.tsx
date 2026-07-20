"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useReturns } from "@/hooks/usePharmacy";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { SectionLoader } from "@/components/ui/SectionLoader";
import type { DrugReturn } from "@/types/pharmacy";

export default function ReturnsPage() {
  const { data, isLoading } = useReturns();
  const [toast, setToast] = useState<string | null>(null);
  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 3000);
  };

  const cols: Column<DrugReturn>[] = [
    { header: "Ref", cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { header: "Date", cell: (r) => <span className="whitespace-nowrap">{r.date}</span> },
    { header: "Drug", cell: (r) => <span className="font-medium">{r.drug}</span> },
    { header: "Qty", cell: (r) => r.quantity },
    { header: "Batch", cell: (r) => <span className="font-mono text-xs">{r.batchNo}</span> },
    { header: "Reason", cell: (r) => r.reason },
    { header: "Returned by", cell: (r) => r.returnedBy },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Returns & Adjustments"
        subtitle="Process ward/patient returns and adjust stock. Expired or tampered items cannot be returned."
        action={
          <Button onClick={() => notify("New return workflow is a demo action.")}>
            <Plus className="h-4 w-4" /> Record return
          </Button>
        }
      />

      {toast && (
        <div className="mb-5">
          <Alert tone="info">{toast}</Alert>
        </div>
      )}

      {isLoading ? (
        <SectionLoader />
      ) : (
        <Card>
          <CardHeader title="Recent returns" />
          <DataTable columns={cols} rows={data ?? []} rowKey={(r) => r.id} empty="No returns logged." />
        </Card>
      )}
    </div>
  );
}
