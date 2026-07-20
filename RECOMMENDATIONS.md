# KOKO Pharmacy — Recommended Additions

This app implements the Pharmacy module exactly as described in the PRD (§7): dashboard,
prescription queue, e-prescription review with interaction + allergy alerts, dispensing,
controlled-drug dual sign-off, partial dispensing, outsourced labelling, returns,
inventory, expiry management, low-stock alerts, and dispensing history.

Below are enhancements worth considering **beyond** the PRD — grouped by value, with a
rough effort tag. All are additive and fit the existing screens.

## Safety & clinical (highest impact)
- **Barcode / QR scan at dispense** — scan the drug pack and batch to confirm the right
  drug/batch is picked, cutting dispensing errors. *(medium)*
- **FEFO enforcement** — the batch picker already sorts by expiry; make first-expiry-first-out
  the default/locked choice and warn if a later-expiry batch is selected. *(quick win)*
- **Weight-based & renal dose check** — for paediatric/renal patients (e.g. the child malaria
  case), flag doses outside the safe range, not just interactions. *(medium)*
- **Duplicate-therapy & full-profile interaction check** — check the new prescription against
  the patient's *entire* active medication list, and flag therapeutic duplication. *(medium)*
- **Pharmacist verification step** — separate technician (prepares) from pharmacist (verifies
  before handover), matching real dual-role pharmacy workflow and the PRD's target users. *(medium)*

## Inventory & supply chain
- **Auto-reorder & purchase orders** — from low-stock alerts, generate a supplier PO with the
  reorder quantity instead of a manual note. *(medium)*
- **Cold-chain monitoring** — temperature log per fridge for insulin/vaccines, with excursion
  alerts (several stocked items are cold-chain). *(medium)*
- **Ward / inter-store stock transfers** — request and track stock moving between outpatient,
  inpatient, emergency, and the main store. *(medium)*
- **Expiry disposal workflow** — quarantine bin + NAFDAC-compliant disposal documentation for
  expired stock (currently we only flag it). *(quick win → medium)*

## Controlled substances
- **Running-balance reconciliation** — scheduled physical counts vs system balance with
  discrepancy alerts; the register already keeps a balance column. *(medium)*
- **Biometric second sign-off** — replace the witness dropdown with a real second-pharmacist
  biometric/PIN confirmation for a stronger audit trail. *(medium)*

## Patient-facing & hand-off
- **Collection confirmation** — capture a patient signature/OTP that medication was collected,
  closing the loop on dispensing. *(quick win)*
- **Partial-balance notification** — auto-notify the patient (SMS/push) when the pending
  balance of a partial dispense is back in stock (PRD mentions the balance; add the alert). *(quick win)*
- **Multilingual medication labels + digital PIL** — English/Hausa/Yoruba/Igbo counselling
  points, with a QR on the label linking to a patient information leaflet. *(medium)*
- **Generic-substitution suggestions** — when a drug is out of stock, suggest an in-stock
  therapeutic equivalent before defaulting to "outsourced". *(medium)*

## Insurance & billing
- **Formulary / HMO check at dispense** — show whether the drug is covered and the
  co-pay, and surface pre-authorisation status (ties into the existing billing service). *(medium)*

## Analytics & operations
- **Pharmacy analytics** — dispensing volume, top drugs, stock-out frequency, average queue
  wait / turnaround time, and per-pharmacist throughput. *(medium)*
- **Offline-first dispensing** — the PRD calls for offline support; ensure the dispense queue
  and stock reads work offline and sync on reconnect. *(large)*

## Quick wins to do first
1. FEFO-locked batch selection
2. Collection confirmation (signature/OTP)
3. Partial-balance-available notification
4. Expiry quarantine/disposal log

---

*Built as a Next.js web app mirroring the KOKO Patient Portal design system. The PRD targets
React Native for the native mobile app; this web build lets stakeholders see and demo the
pharmacist experience, and is responsive for phone use.*
