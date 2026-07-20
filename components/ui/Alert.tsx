import { ReactNode } from "react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type Tone = "success" | "error" | "info";

const tones: Record<Tone, { wrap: string; icon: ReactNode }> = {
  success: {
    wrap: "bg-green-50 text-green-800 border-green-200",
    icon: <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600" />,
  },
  error: {
    wrap: "bg-red-50 text-red-800 border-red-200",
    icon: <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />,
  },
  info: {
    wrap: "bg-brand-light text-navy border-brand-ring/40",
    icon: <Info className="h-5 w-5 shrink-0 text-brand" />,
  },
};

export function Alert({
  tone = "info",
  title,
  children,
}: {
  tone?: Tone;
  title?: string;
  children?: ReactNode;
}) {
  const t = tones[tone];
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl border px-4 py-3 text-sm",
        t.wrap,
      )}
      role={tone === "error" ? "alert" : "status"}
    >
      {t.icon}
      <div className="space-y-0.5">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className="leading-relaxed">{children}</div>}
      </div>
    </div>
  );
}
