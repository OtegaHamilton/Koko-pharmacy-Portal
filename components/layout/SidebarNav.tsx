"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertTriangle,
  CalendarClock,
  ClipboardList,
  LayoutDashboard,
  Package,
  ScrollText,
  ShieldAlert,
  Undo2,
  UserCircle,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}
interface NavGroup {
  heading: string;
  items: NavItem[];
}

const groups: NavGroup[] = [
  {
    heading: "Overview",
    items: [{ label: "Dashboard", href: "/dashboard", icon: LayoutDashboard }],
  },
  {
    heading: "Dispensing",
    items: [
      { label: "Prescription Queue", href: "/prescriptions", icon: ClipboardList },
      { label: "Controlled Drugs", href: "/controlled", icon: ShieldAlert },
      { label: "Returns & Adjustments", href: "/returns", icon: Undo2 },
    ],
  },
  {
    heading: "Inventory",
    items: [
      { label: "Drug Inventory", href: "/inventory", icon: Package },
      { label: "Expiry Management", href: "/expiry", icon: CalendarClock },
      { label: "Low Stock", href: "/low-stock", icon: AlertTriangle },
    ],
  },
  {
    heading: "Records",
    items: [
      { label: "Dispensing History", href: "/history", icon: ScrollText },
      { label: "Profile", href: "/profile", icon: UserCircle },
    ],
  },
];

/** Shared inner content for both the desktop sidebar and the mobile drawer. */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <>
      <div className="flex items-center gap-3 border-b border-white/10 px-6 py-5">
        <div className="rounded-lg bg-white px-2.5 py-1.5 text-base font-extrabold leading-none text-navy">
          CALM
        </div>
        <div>
          <p className="text-sm font-semibold leading-tight">KOKO Pharmacy</p>
          <p className="text-[0.7rem] text-white/60">Dispensing &amp; Inventory</p>
        </div>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-6">
        {groups.map((group) => (
          <div key={group.heading}>
            <p className="px-3 pb-2 text-[0.65rem] font-semibold uppercase tracking-wider text-white/40">
              {group.heading}
            </p>
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active =
                  pathname === item.href || pathname.startsWith(item.href + "/");
                const Icon = item.icon;
                return (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                        active
                          ? "bg-white/15 font-semibold text-white"
                          : "text-white/80 hover:bg-white/10 hover:text-white",
                      )}
                    >
                      <Icon className="h-[18px] w-[18px]" />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 px-6 py-4 text-[0.7rem] text-white/50">
        Powered by CalmGlobal
      </div>
    </>
  );
}
