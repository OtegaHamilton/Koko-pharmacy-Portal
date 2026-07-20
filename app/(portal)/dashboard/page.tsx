"use client";

import Link from "next/link";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Package,
} from "lucide-react";
import { useAppSelector } from "@/store/hooks";
import { useDashboard } from "@/hooks/usePharmacy";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";
import { SectionLoader } from "@/components/ui/SectionLoader";

export default function DashboardPage() {
  const user = useAppSelector((s) => s.auth.user);
  const { data, isLoading } = useDashboard();

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title={`Welcome, ${user?.firstName ?? "Pharmacist"}`}
        subtitle={`${user?.facility ?? "CALM Global Test Clinic"} · today's dispensing workload`}
        action={
          <div className="hidden gap-2 sm:flex">
            <Link href="/prescriptions">
              <Button>
                <ClipboardList className="h-4 w-4" /> View queue
              </Button>
            </Link>
            <Link href="/inventory">
              <Button variant="secondary">
                <Package className="h-4 w-4" /> Check stock
              </Button>
            </Link>
          </div>
        }
      />

      {isLoading || !data ? (
        <SectionLoader />
      ) : (
        <div className="space-y-6">
          {/* Pending prescriptions split + alerts */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link href="/prescriptions">
              <StatCard
                label="Pending prescriptions"
                value={
                  data.pendingOutpatient +
                  data.pendingInpatient +
                  data.pendingEmergency
                }
                icon={ClipboardList}
                hint={`${data.pendingOutpatient} outpatient · ${data.pendingInpatient} inpatient · ${data.pendingEmergency} emergency`}
              />
            </Link>
            <Link href="/expiry">
              <StatCard
                label="Near-expiry drugs"
                value={data.nearExpiryCount}
                icon={CalendarClock}
                tone="amber"
                hint={`${data.expiredCount} already expired`}
              />
            </Link>
            <Link href="/low-stock">
              <StatCard
                label="Low stock alerts"
                value={data.lowStockCount}
                icon={AlertTriangle}
                tone="red"
                hint="Below minimum threshold"
              />
            </Link>
            <StatCard
              label="Dispensed today"
              value={data.dispensedToday}
              icon={CheckCircle2}
              tone="green"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Top of queue */}
            <Card className="lg:col-span-2">
              <CardHeader
                title="Top of the queue"
                action={
                  <Link
                    href="/prescriptions"
                    className="text-sm font-medium text-brand hover:text-brand-hover"
                  >
                    View all
                  </Link>
                }
              />
              <CardBody className="space-y-3">
                {data.topOfQueue.map((p) => (
                  <Link
                    key={p.id}
                    href={`/prescriptions/${p.id}`}
                    className="block rounded-xl border border-surface-border p-4 hover:bg-surface-muted/50"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-ink">{p.patientName}</p>
                      <div className="flex items-center gap-2">
                        {p.priority !== "routine" && (
                          <StatusPill
                            status={p.priority}
                            tone={p.priority === "emergency" ? "red" : "amber"}
                          />
                        )}
                        <StatusPill
                          status={p.patientType}
                          tone={p.patientType === "inpatient" ? "blue" : "gray"}
                        />
                      </div>
                    </div>
                    <p className="mt-1 text-sm text-ink-soft">
                      {p.drugs.length} drug{p.drugs.length > 1 ? "s" : ""} ·{" "}
                      {p.prescriber} · waiting {p.waitingMins} min
                      {p.ward ? ` · ${p.ward}` : ""}
                    </p>
                  </Link>
                ))}
              </CardBody>
            </Card>

            {/* Alerts column */}
            <div className="space-y-6">
              <Card>
                <CardHeader title="Low stock" />
                <CardBody className="space-y-2">
                  {data.lowStock.length === 0 ? (
                    <p className="text-sm text-ink-faint">All items above threshold.</p>
                  ) : (
                    data.lowStock.map((s) => (
                      <div key={s.drug} className="flex items-center justify-between text-sm">
                        <span className="text-ink">{s.drug}</span>
                        <span className="font-medium text-red-600">
                          {s.current}/{s.minStock} {s.unit}
                        </span>
                      </div>
                    ))
                  )}
                </CardBody>
              </Card>
              <Card>
                <CardHeader title="Expiry alerts" />
                <CardBody className="space-y-2">
                  {data.expiry.map((e) => (
                    <div key={e.batchNo} className="flex items-center justify-between text-sm">
                      <span className="text-ink">{e.drug}</span>
                      <StatusPill
                        status={e.daysLeft < 0 ? "expired" : `${e.daysLeft}d left`}
                        tone={e.daysLeft < 0 ? "red" : "amber"}
                      />
                    </div>
                  ))}
                </CardBody>
              </Card>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
