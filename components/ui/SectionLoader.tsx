import { Spinner } from "./Spinner";

export function SectionLoader({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-sm text-ink-soft">
      <Spinner className="h-5 w-5 text-brand" />
      {label}
    </div>
  );
}
