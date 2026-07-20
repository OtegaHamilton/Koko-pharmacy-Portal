/**
 * Left-hand brand panel for the auth screens — recreates the CALM Global /
 * KOKO split-screen look from the product screenshots.
 */
export function BrandPanel() {
  return (
    <div className="relative hidden overflow-hidden bg-brand md:flex md:w-1/2 lg:w-[45%]">
      {/* soft decorative circles */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute right-10 top-1/3 h-40 w-40 rounded-full bg-white/5" />

      <div className="relative z-10 flex w-full flex-col items-center justify-center px-10 text-center text-white">
        <h1 className="text-4xl font-bold tracking-tight">KOKO Pharmacy</h1>
        <p className="mt-3 text-sm font-medium uppercase tracking-[0.2em] text-white/70">
          Dispensing & medication management
        </p>

        {/* CALM Global logo card */}
        <div className="mt-12 rounded-2xl bg-white px-10 py-7 shadow-panel">
          <div className="text-2xl font-extrabold leading-none text-navy">
            CALM
          </div>
          <div className="mt-1 text-[0.7rem] font-semibold tracking-wide text-ink-soft">
            GLOBAL INFOTECH
          </div>
          <div className="mt-0.5 text-[0.6rem] italic text-brand">
            ...Intelligent. Reliable
          </div>
        </div>

        <p className="mt-12 text-xs text-white/60">Powered by CalmGlobal</p>
      </div>
    </div>
  );
}
