"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { SidebarNav } from "./SidebarNav";
import { cn } from "@/lib/utils/cn";

/** Slide-in navigation drawer for phones/tablets (< md). */
export function MobileSidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  // Lock body scroll while the drawer is open.
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [open]);

  return (
    <div className={cn("md:hidden", open ? "" : "pointer-events-none")}>
      {/* backdrop */}
      <div
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-40 bg-black/50 transition-opacity",
          open ? "opacity-100" : "opacity-0",
        )}
        aria-hidden="true"
      />
      {/* drawer */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-navy text-white shadow-panel transition-transform duration-200",
          open ? "translate-x-0" : "-translate-x-full",
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
      >
        <button
          onClick={onClose}
          aria-label="Close menu"
          className="absolute right-3 top-4 rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
        <SidebarNav onNavigate={onClose} />
      </aside>
    </div>
  );
}
