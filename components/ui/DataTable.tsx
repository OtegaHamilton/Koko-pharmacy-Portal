import { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  empty = "No records to show.",
}: {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T, i: number) => string;
  empty?: string;
}) {
  if (rows.length === 0) {
    return (
      <div className="px-5 py-10 text-center text-sm text-ink-faint">{empty}</div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-surface-border bg-surface-muted/60">
            {columns.map((c) => (
              <th
                key={c.header}
                className={cn(
                  "whitespace-nowrap px-5 py-3 text-xs font-semibold uppercase tracking-wide text-ink-faint",
                  c.className,
                )}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={rowKey(row, i)}
              className="border-b border-surface-border last:border-0 hover:bg-surface-muted/40"
            >
              {columns.map((c) => (
                <td
                  key={c.header}
                  className={cn("px-5 py-3.5 text-ink", c.className)}
                >
                  {c.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
