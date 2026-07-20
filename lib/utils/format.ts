/** Format a Naira amount, e.g. 12500 → "₦12,500". */
export function naira(amount: number): string {
  return `₦${amount.toLocaleString("en-NG")}`;
}

/** Format an ISO date (yyyy-mm-dd) → "14 Jul 2026". Returns "—" if empty. */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
