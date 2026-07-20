import { SidebarNav } from "./SidebarNav";

/** Desktop sidebar — hidden on small screens (see MobileSidebar for phones). */
export function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 flex-col bg-navy text-white md:flex print:hidden">
      <SidebarNav />
    </aside>
  );
}
