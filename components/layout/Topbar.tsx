"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, LogOut, Menu } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { clearAuth } from "@/store/authSlice";
import { GlobalSearch } from "./GlobalSearch";

function initials(first?: string, last?: string): string {
  const a = first?.[0] ?? "";
  const b = last?.[0] ?? "";
  return (a + b).toUpperCase() || "P";
}

export function Topbar({ onMenuClick }: { onMenuClick?: () => void }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const [today, setToday] = useState("");

  // Compute the date client-side only, to avoid SSR/CSR hydration mismatch.
  useEffect(() => {
    setToday(
      new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    );
  }, []);

  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Pharmacist";

  const handleLogout = () => {
    dispatch(clearAuth());
    router.replace("/login");
  };

  return (
    <header className="flex items-center gap-3 border-b border-surface-border bg-white px-4 py-3 md:px-6 print:hidden">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open menu"
        className="rounded-lg p-2 text-ink-soft hover:bg-surface-muted md:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      <span className="text-sm font-bold text-ink md:hidden">KOKO Pharmacy</span>

      <GlobalSearch />

      <div className="ml-auto flex items-center gap-4">
        <span className="hidden text-sm text-ink-soft lg:inline">
          {user?.facility ?? "CALM Global Test Clinic"}
        </span>
        <span className="hidden text-sm text-ink-soft sm:inline">{today}</span>

        <button
          type="button"
          className="relative rounded-lg p-2 text-ink-soft hover:bg-surface-muted"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white">
            {initials(user?.firstName, user?.lastName)}
          </div>
          <div className="hidden leading-tight sm:block">
            <p className="text-sm font-semibold text-ink">{fullName}</p>
            <span className="inline-flex items-center rounded-full bg-brand-light px-1.5 py-0.5 text-[0.65rem] font-medium text-brand">
              {user?.roleLabel ?? "Pharmacist"}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-1.5 rounded-lg border border-surface-border px-3 py-2 text-sm font-medium text-ink-soft hover:bg-surface-muted"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Sign out</span>
        </button>
      </div>
    </header>
  );
}
