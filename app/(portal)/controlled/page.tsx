"use client";

import { ShieldAlert } from "lucide-react";
import { useControlledLog } from "@/hooks/usePharmacy";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Alert } from "@/components/ui/Alert";
import { SectionLoader } from "@/components/ui/SectionLoader";
import type { ControlledLogEntry } from "@/types/pharmacy";

export default function ControlledPage() {
  const { data, isLoading } = useControlledLog();

  const cols: Column<ControlledLogEntry>[] = [
    { header: "Ref", cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { header: "Date", cell: (r) => <span className="whitespace-nowrap">{r.date}</span> },
    { header: "Drug", cell: (r) => <span className="font-medium">{r.drug}</span> },
    { header: "Qty", cell: (r) => r.quantity },
    { header: "Patient", cell: (r) => r.patientName },
    { header: "Pharmacist", cell: (r) => r.pharmacist },
    { header: "Witness", cell: (r) => r.witness },
    { header: "Reason", cell: (r) => <span className="text-ink-soft">{r.reason}</span> },
    { header: "Balance", cell: (r) => <span className="font-semibold">{r.balanceAfter}</span> },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Controlled Drugs Register"
        subtitle="Schedule 1 & 2 substances — dual sign-off, mandatory reason, immutable audit log."
      />

      <div className="mb-5">
        <Alert tone="info" title="Dual sign-off required">
          Every controlled-drug dispense must be confirmed by two authorised pharmacists
          and logged with a reason. Entries below form the running balance register.
        </Alert>
      </div>

      {isLoading ? (
        <SectionLoader />
      ) : (
        <Card>
          <CardHeader title="Audit log" />
          <DataTable columns={cols} rows={data ?? []} rowKey={(r) => r.id} />
        </Card>
      )}

      <p className="mt-4 flex items-center gap-1.5 text-xs text-ink-faint">
        <ShieldAlert className="h-3.5 w-3.5" /> Records are append-only and cannot be
        edited or deleted.
      </p>
    </div>
  );
}
