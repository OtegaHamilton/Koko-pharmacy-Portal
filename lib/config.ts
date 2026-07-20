// Single switch for mock (dummy-data) mode. Defaults to ON so the demo works
// everywhere (incl. Vercel) without any env config — while the backend portal
// endpoints are still being built. Set NEXT_PUBLIC_USE_MOCK=false to hit the
// real API once it's live.
export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== "false";
