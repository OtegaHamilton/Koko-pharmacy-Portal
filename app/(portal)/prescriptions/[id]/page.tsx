"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertTriangle, ArrowLeft, Check, ShieldAlert } from "lucide-react";
import { useDrugs, usePrescription } from "@/hooks/usePharmacy";
import { useAppDispatch } from "@/store/hooks";
import { addBalance } from "@/store/balancesSlice";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Input } from "@/components/ui/Input";
import { SectionLoader } from "@/components/ui/SectionLoader";
import type { Batch, DrugLine, Drug } from "@/types/pharmacy";

const severityTone = { major: "red", moderate: "amber", minor: "blue" } as const;
const WITNESSES = ["Bunmi Ade", "Kemi Johnson", "Sefiu Lawal"];

// Simple demo allergy matcher (e.g. Penicillin allergy ↔ *cillin drugs).
function drugConflictsAllergy(drugName: string, allergies: string[]): string | null {
  const n = drugName.toLowerCase();
  for (const a of allergies) {
    const al = a.toLowerCase();
    if (al.includes("penicillin") && n.includes("cillin")) return a;
    if (al.includes("sulfa") && (n.includes("sulfa") || n.includes("cotrim"))) return a;
    if (n.includes(al)) return a;
  }
  return null;
}

export default function PrescriptionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: rx, isLoading } = usePrescription(id);
  const { data: drugs } = useDrugs();
  const dispatch = useAppDispatch();
  const [ack, setAck] = useState(false);
  const [statuses, setStatuses] = useState<Record<string, string>>({});
  const [collections, setCollections] = useState<Record<string, { by: string; at: string }>>({});
  const [toast, setToast] = useState<string | null>(null);

  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 3500);
  };

  if (isLoading) return <SectionLoader />;
  if (!rx) {
    return (
      <div className="mx-auto max-w-3xl">
        <Alert tone="error">Prescription not found.</Alert>
        <Link href="/prescriptions" className="mt-4 inline-block text-sm text-brand">
          ← Back to queue
        </Link>
      </div>
    );
  }

  const hasAlerts = rx.interactions.length > 0;
  const mustAck = hasAlerts && !ack;

  const batchesFor = (line: DrugLine): Batch[] => {
    const match = (drugs ?? []).find((d: Drug) => d.generic === line.name);
    if (!match) return [];
    // FEFO: earliest-expiry batch first, so it's always the default pick.
    return match.batches
      .filter((b) => new Date(b.expiry) > new Date())
      .sort((a, b) => new Date(a.expiry).getTime() - new Date(b.expiry).getTime());
  };

  return (
    <div className="mx-auto max-w-4xl">
      <Link
        href="/prescriptions"
        className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:text-brand-hover"
      >
        <ArrowLeft className="h-4 w-4" /> Back to queue
      </Link>

      <PageHeader
        title={rx.patientName}
        subtitle={`${rx.mrn} · ${rx.age}y ${rx.gender}${rx.ward ? ` · ${rx.ward}` : " · Outpatient"} · ${rx.id}`}
        action={
          <div className="flex items-center gap-2">
            {rx.priority !== "routine" && (
              <StatusPill status={rx.priority} tone={rx.priority === "emergency" ? "red" : "amber"} />
            )}
            <StatusPill status={rx.patientType} tone={rx.patientType === "inpatient" ? "blue" : "gray"} />
          </div>
        }
      />

      {toast && (
        <div className="mb-5">
          <Alert tone="success">{toast}</Alert>
        </div>
      )}

      {/* Allergy banner */}
      {rx.allergies.length > 0 && (
        <div className="mb-4">
          <Alert tone="error" title="Documented allergies">
            {rx.allergies.join(", ")} — verify every drug line below before dispensing.
          </Alert>
        </div>
      )}

      {/* Interaction alerts panel */}
      {hasAlerts && (
        <Card className="mb-4">
          <CardHeader title="Drug interaction alerts" />
          <CardBody className="space-y-3">
            {rx.interactions.map((it, i) => (
              <div key={i} className="flex items-start gap-3 rounded-xl border border-surface-border p-3">
                <AlertTriangle
                  className={`h-5 w-5 shrink-0 ${
                    it.severity === "major"
                      ? "text-red-600"
                      : it.severity === "moderate"
                        ? "text-amber-600"
                        : "text-brand"
                  }`}
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-ink">{it.pair}</span>
                    <StatusPill status={it.severity} tone={severityTone[it.severity]} />
                  </div>
                  <p className="mt-0.5 text-sm text-ink-soft">{it.description}</p>
                </div>
              </div>
            ))}
            {mustAck ? (
              <Button variant="secondary" onClick={() => setAck(true)}>
                <Check className="h-4 w-4" /> Acknowledge alerts to enable dispensing
              </Button>
            ) : (
              <p className="text-sm font-medium text-green-700">✓ Alerts acknowledged</p>
            )}
          </CardBody>
        </Card>
      )}

      <Card className="mb-4">
        <CardHeader title="Clinical notes" />
        <CardBody className="text-sm text-ink-soft">
          {rx.clinicalNotes} <span className="text-ink-faint">— {rx.prescriber}</span>
        </CardBody>
      </Card>

      {/* Drug lines */}
      <div className="space-y-4">
        {rx.drugs.map((line) => {
          const conflict = drugConflictsAllergy(line.name, rx.allergies);
          const batches = batchesFor(line);
          const status = statuses[line.id];
          return (
            <DrugCard
              key={line.id}
              line={line}
              batches={batches}
              conflict={conflict}
              disabled={mustAck}
              status={status}
              collection={collections[line.id]}
              onDispense={(msg, st, remaining) => {
                setStatuses((s) => ({ ...s, [line.id]: st }));
                notify(msg);
                if (st === "partial" && remaining && remaining > 0) {
                  const unit = (drugs ?? []).find((d) => d.generic === line.name)?.unit ?? "units";
                  dispatch(
                    addBalance({
                      patientName: rx.patientName,
                      mrn: rx.mrn,
                      drug: line.name,
                      remainingQty: remaining,
                      unit,
                    }),
                  );
                }
              }}
              onCollect={(by) => {
                setCollections((c) => ({
                  ...c,
                  [line.id]: { by, at: new Date().toLocaleString("en-GB") },
                }));
                notify(`${line.name} collection confirmed for ${by}.`);
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

function DrugCard({
  line,
  batches,
  conflict,
  disabled,
  status,
  collection,
  onDispense,
  onCollect,
}: {
  line: DrugLine;
  batches: Batch[];
  conflict: string | null;
  disabled: boolean;
  status?: string;
  collection?: { by: string; at: string };
  onDispense: (msg: string, status: string, remaining?: number) => void;
  onCollect: (by: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [batch, setBatch] = useState("");
  const [qty, setQty] = useState(String(line.quantity));
  const [printLabel, setPrintLabel] = useState(true);
  const [witness, setWitness] = useState("");
  const [reason, setReason] = useState("");
  const [collectorName, setCollectorName] = useState("");

  // FEFO: default to the earliest-expiry batch as soon as the dispense form opens.
  useEffect(() => {
    if (open && !batch && batches.length > 0) {
      setBatch(batches[0].batchNo);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const selectedIndex = batches.findIndex((b) => b.batchNo === batch);
  // batches is FEFO-sorted; flag if an earlier (already-expiring-sooner) batch with
  // enough stock for this quantity was skipped over.
  const skippedEarlierBatch =
    selectedIndex > 0 &&
    batches.slice(0, selectedIndex).some((b) => b.quantity >= Number(qty || 0));

  const selectedBatch = batches.find((b) => b.batchNo === batch);
  const canConfirm =
    !line.outsourced &&
    !!batch &&
    Number(qty) > 0 &&
    (!line.controlled || (!!witness && !!reason));
  const isPartial = Number(qty) < line.quantity;

  const confirm = () => {
    const st = isPartial ? "partial" : "dispensed";
    const remaining = isPartial ? line.quantity - Number(qty) : undefined;
    onDispense(
      `${line.name} ${st} (${qty}/${line.quantity})${printLabel ? " · label printed" : ""}${
        line.controlled ? ` · controlled, witnessed by ${witness}` : ""
      }${remaining ? ` · pending balance of ${remaining} tracked` : ""}.`,
      st,
      remaining,
    );
    setOpen(false);
  };

  return (
    <Card>
      <CardBody>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-semibold text-ink">{line.name}</p>
              {line.controlled && <StatusPill status="Controlled" tone="red" />}
              {line.outsourced && <StatusPill status="Outsourced" tone="amber" />}
              {status && (
                <StatusPill status={status} tone={status === "partial" ? "amber" : "green"} />
              )}
            </div>
            <p className="mt-1 text-sm text-ink-soft">
              {line.dose} · {line.route} · {line.frequency} · {line.duration} · qty{" "}
              {line.quantity}
            </p>
            {line.instructions && (
              <p className="mt-1 text-xs text-ink-faint">{line.instructions}</p>
            )}
          </div>
        </div>

        {conflict && (
          <div className="mt-3">
            <Alert tone="error">
              Allergy flag: patient is allergic to <strong>{conflict}</strong>. Do not
              dispense without prescriber confirmation.
            </Alert>
          </div>
        )}

        {/* Actions / status */}
        {status && status !== "outsourced" ? (
          <div className="mt-3">
            <p className="text-sm font-medium text-green-700">
              ✓ {status === "partial" ? "Partially dispensed" : "Dispensed"}
            </p>
            {collection ? (
              <p className="mt-1.5 text-sm text-ink-soft">
                ✓ Collected by <span className="font-medium text-ink">{collection.by}</span> ·{" "}
                {collection.at}
              </p>
            ) : (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Input
                  value={collectorName}
                  onChange={(e) => setCollectorName(e.target.value)}
                  placeholder="Patient / representative name"
                  className="max-w-[220px] py-2 text-sm"
                />
                <Button
                  variant="secondary"
                  className="px-3 py-2 text-sm"
                  disabled={!collectorName.trim()}
                  onClick={() => onCollect(collectorName.trim())}
                >
                  Confirm collection
                </Button>
              </div>
            )}
          </div>
        ) : status === "outsourced" ? (
          <p className="mt-3 text-sm text-amber-700">
            Marked outsourced — patient to obtain externally. Excluded from stock.
          </p>
        ) : line.outsourced ? (
          <p className="mt-3 text-sm text-amber-700">
            Marked outsourced — patient to obtain externally. Excluded from stock.
          </p>
        ) : (
          <div className="mt-3">
            {!open ? (
              <div className="flex flex-wrap gap-2">
                <Button
                  className="px-3 py-2 text-sm"
                  disabled={disabled}
                  onClick={() => setOpen(true)}
                >
                  Dispense
                </Button>
                <Button
                  variant="ghost"
                  className="px-3 py-2 text-sm text-amber-700 hover:bg-amber-50"
                  onClick={() =>
                    onDispense(`${line.name} marked as outsourced.`, "outsourced")
                  }
                >
                  Mark as outsourced
                </Button>
                {disabled && (
                  <span className="self-center text-xs text-ink-faint">
                    Acknowledge interaction alerts first
                  </span>
                )}
              </div>
            ) : (
              <div className="space-y-3 rounded-xl border border-surface-border bg-surface-muted/40 p-4">
                {line.controlled && (
                  <div className="flex items-center gap-2 text-sm font-medium text-red-700">
                    <ShieldAlert className="h-4 w-4" /> Controlled drug — dual sign-off
                    required
                  </div>
                )}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-ink-soft">
                      Batch (FEFO — earliest expiry pre-selected)
                    </label>
                    <select
                      value={batch}
                      onChange={(e) => setBatch(e.target.value)}
                      className="w-full rounded-lg border border-surface-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-ring/40"
                    >
                      <option value="">
                        {batches.length ? "Select batch…" : "No stock — outsource"}
                      </option>
                      {batches.map((b, i) => (
                        <option key={b.batchNo} value={b.batchNo}>
                          {b.batchNo} · exp {b.expiry} · {b.quantity} left{i === 0 ? " (FEFO)" : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-ink-soft">
                      Quantity (ordered {line.quantity})
                    </label>
                    <Input
                      value={qty}
                      onChange={(e) => setQty(e.target.value)}
                      inputMode="numeric"
                    />
                  </div>
                </div>
                {selectedBatch && (
                  <p className="text-xs text-ink-faint">
                    Expiry auto-filled: {selectedBatch.expiry}
                  </p>
                )}
                {skippedEarlierBatch && (
                  <Alert tone="error">
                    FEFO violation: an earlier-expiring batch has enough stock for this
                    quantity. Dispense that one first unless there&apos;s a clinical reason
                    not to.
                  </Alert>
                )}
                {line.controlled && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-ink-soft">
                        Witnessing pharmacist
                      </label>
                      <select
                        value={witness}
                        onChange={(e) => setWitness(e.target.value)}
                        className="w-full rounded-lg border border-surface-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-ring/40"
                      >
                        <option value="">Select…</option>
                        {WITNESSES.map((w) => (
                          <option key={w} value={w}>
                            {w}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-ink-soft">
                        Reason
                      </label>
                      <Input value={reason} onChange={(e) => setReason(e.target.value)} />
                    </div>
                  </div>
                )}
                <label className="flex items-center gap-2 text-sm text-ink-soft">
                  <input
                    type="checkbox"
                    checked={printLabel}
                    onChange={(e) => setPrintLabel(e.target.checked)}
                  />
                  Print dispensing label
                </label>
                {isPartial && batch && (
                  <p className="text-xs text-amber-700">
                    Partial dispense — remaining {line.quantity - Number(qty)} will show a
                    pending balance.
                  </p>
                )}
                <div className="flex gap-2">
                  <Button className="px-3 py-2 text-sm" disabled={!canConfirm} onClick={confirm}>
                    Confirm dispense
                  </Button>
                  <Button
                    variant="secondary"
                    className="px-3 py-2 text-sm"
                    onClick={() => setOpen(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </CardBody>
    </Card>
  );
}
