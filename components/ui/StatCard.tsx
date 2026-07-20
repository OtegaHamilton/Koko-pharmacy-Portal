import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";
import { Card } from "./Card";

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  tone = "brand",
}: {
  label: string;
  value: ReactNode;
  icon: LucideIcon;
  hint?: string;
  tone?: "brand" | "green" | "amber" | "red";
}) {
  const iconTone = {
    brand: "bg-brand-light text-brand",
    green: "bg-green-100 text-green-700",
    amber: "bg-amber-100 text-amber-700",
    red: "bg-red-100 text-red-600",
  }[tone];

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <span className="text-sm text-ink-soft">{label}</span>
        <span className={`rounded-lg p-2 ${iconTone}`}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-bold text-ink">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-faint">{hint}</p>}
    </Card>
  );
}
