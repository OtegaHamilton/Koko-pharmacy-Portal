import { USE_MOCK_AUTH } from "@/lib/api/mock";

/** Small fixed badge shown only when mock auth is enabled, so simulated
 *  responses are never mistaken for the real backend. */
export function MockModeBadge() {
  if (!USE_MOCK_AUTH) return null;
  return (
    <div className="fixed bottom-3 right-3 z-50 rounded-full bg-amber-400 px-3 py-1 text-xs font-semibold text-amber-950 shadow-card print:hidden">
      Demo mode — mock data
    </div>
  );
}
