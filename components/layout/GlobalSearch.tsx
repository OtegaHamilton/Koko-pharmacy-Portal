"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, User } from "lucide-react";
import { usePatients } from "@/hooks/usePharmacy";

const PAGES: { label: string; href: string }[] = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Prescription Queue", href: "/prescriptions" },
  { label: "Controlled Drugs", href: "/controlled" },
  { label: "Returns & Adjustments", href: "/returns" },
  { label: "Drug Inventory", href: "/inventory" },
  { label: "Expiry Management", href: "/expiry" },
  { label: "Low Stock", href: "/low-stock" },
  { label: "Dispensing History", href: "/history" },
  { label: "Profile", href: "/profile" },
];

export function GlobalSearch() {
  const router = useRouter();
  const { data: patients } = usePatients();
  const inputRef = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);

  // Ctrl/Cmd+K focuses the search.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const term = q.trim().toLowerCase();
  const matchedPatients = (patients ?? [])
    .filter((p) => !term || p.name.toLowerCase().includes(term) || p.mrn.toLowerCase().includes(term))
    .slice(0, 6);
  const matchedPages = PAGES.filter((p) => term && p.label.toLowerCase().includes(term)).slice(0, 5);

  const go = (href: string) => {
    setOpen(false);
    setQ("");
    router.push(href);
  };

  const showDropdown = open && (matchedPatients.length > 0 || matchedPages.length > 0);

  return (
    <div className="relative hidden max-w-md flex-1 md:block">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
      <input
        ref={inputRef}
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        type="search"
        placeholder="Search patients, modules…"
        className="w-full rounded-lg border border-surface-border bg-surface-muted py-2 pl-9 pr-16 text-sm placeholder:text-ink-faint focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-ring/40"
      />
      <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-surface-border bg-white px-1.5 py-0.5 text-[0.65rem] text-ink-faint">
        Ctrl K
      </kbd>

      {showDropdown && (
        <div className="absolute z-50 mt-1 w-full overflow-hidden rounded-xl border border-surface-border bg-white shadow-panel">
          {matchedPatients.length > 0 && (
            <div className="py-1">
              <p className="px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-wide text-ink-faint">
                Patients
              </p>
              {matchedPatients.map((p) => (
                <button
                  key={p.mrn}
                  // onMouseDown fires before input blur, so navigation isn't cancelled.
                  onMouseDown={(e) => {
                    e.preventDefault();
                    go(`/prescriptions?q=${encodeURIComponent(p.mrn)}`);
                  }}
                  className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm hover:bg-surface-muted"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-light text-brand">
                    <User className="h-3.5 w-3.5" />
                  </span>
                  <span className="font-medium text-ink">{p.name}</span>
                  <span className="ml-auto font-mono text-xs text-ink-faint">{p.mrn}</span>
                </button>
              ))}
            </div>
          )}
          {matchedPages.length > 0 && (
            <div className="border-t border-surface-border py-1">
              <p className="px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-wide text-ink-faint">
                Pages
              </p>
              {matchedPages.map((p) => (
                <button
                  key={p.href}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    go(p.href);
                  }}
                  className="block w-full px-3 py-2 text-left text-sm text-ink hover:bg-surface-muted"
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
