import { cn } from "@/lib/utils/cn";

type Tone = "green" | "amber" | "red" | "blue" | "gray";

const toneClasses: Record<Tone, string> = {
  green: "bg-green-100 text-green-800",
  amber: "bg-amber-100 text-amber-800",
  red: "bg-red-100 text-red-700",
  blue: "bg-brand-light text-brand",
  gray: "bg-slate-100 text-slate-600",
};

// Maps common domain statuses to a tone so pills are consistent across modules.
const statusTone: Record<string, Tone> = {
  // appointments / lab
  scheduled: "blue",
  completed: "green",
  verified: "green",
  cancelled: "red",
  pending: "amber",
  "in-process": "amber",
  "in-progress": "amber",
  // billing
  paid: "green",
  overdue: "red",
  // diagnoses / general
  active: "blue",
  resolved: "green",
  open: "amber",
  due: "amber",
  // lab flags
  normal: "green",
  high: "red",
  low: "amber",
  // severity
  mild: "green",
  moderate: "amber",
  severe: "red",
  expired: "red",
};

export function StatusPill({
  status,
  tone,
}: {
  status: string;
  tone?: Tone;
}) {
  const resolved = tone ?? statusTone[status.toLowerCase()] ?? "gray";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
        toneClasses[resolved],
      )}
    >
      {status}
    </span>
  );
}
