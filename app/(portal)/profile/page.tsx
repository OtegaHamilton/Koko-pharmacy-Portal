"use client";

import { useState } from "react";
import { KeyRound } from "lucide-react";
import { useAppSelector } from "@/store/hooks";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

export default function ProfilePage() {
  const user = useAppSelector((s) => s.auth.user);
  const [toast, setToast] = useState<string | null>(null);
  const [prefs, setPrefs] = useState({
    newPrescriptions: true,
    controlledAlerts: true,
    lowStock: true,
    expiryDaily: true,
  });
  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 3000);
  };
  const toggle = (k: keyof typeof prefs) => setPrefs((p) => ({ ...p, [k]: !p[k] }));

  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Pharmacist";

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Profile" subtitle="Your account and notification settings." />

      {toast && (
        <div className="mb-5">
          <Alert tone="info">{toast}</Alert>
        </div>
      )}

      <Card className="mb-6">
        <CardBody>
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand text-xl font-semibold text-white">
              {(user?.firstName?.[0] ?? "") + (user?.lastName?.[0] ?? "") || "PH"}
            </div>
            <div>
              <p className="text-lg font-bold text-ink">{fullName}</p>
              <div className="mt-1 flex items-center gap-2">
                <StatusPill status={user?.roleLabel ?? "Pharmacist"} tone="blue" />
                <span className="text-sm text-ink-soft">{user?.facility}</span>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Account details" />
          <CardBody className="space-y-2 text-sm">
            <Row k="Username" v={`pharm@${user?.facilityCode ?? "CGT"}`} />
            <Row k="Facility code" v={user?.facilityCode ?? "CGT"} />
            <Row k="Email" v={user?.email ?? "—"} />
            <Row k="Phone" v={user?.phone ?? "—"} />
            <Row k="License no." v="PCN/2021/04821" />
            <div className="pt-2">
              <Button variant="secondary" onClick={() => notify("Change password is a demo action.")}>
                <KeyRound className="h-4 w-4" /> Change password
              </Button>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Notification settings" />
          <CardBody className="space-y-3">
            {[
              { k: "newPrescriptions" as const, label: "New prescription in queue" },
              { k: "controlledAlerts" as const, label: "Controlled-drug activity" },
              { k: "lowStock" as const, label: "Low stock alerts" },
              { k: "expiryDaily" as const, label: "Daily expiry digest" },
            ].map((row) => (
              <div key={row.k} className="flex items-center justify-between">
                <span className="text-sm text-ink">{row.label}</span>
                <button
                  onClick={() => toggle(row.k)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    prefs[row.k] ? "bg-brand" : "bg-slate-300"
                  }`}
                  aria-pressed={prefs[row.k]}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                      prefs[row.k] ? "translate-x-5" : "translate-x-0.5"
                    }`}
                  />
                </button>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-ink-soft">{k}</span>
      <span className="text-right font-medium text-ink">{v}</span>
    </div>
  );
}
