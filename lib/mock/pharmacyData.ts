import type {
  ControlledLogEntry,
  DispensingRecord,
  Drug,
  DrugReturn,
  ExpiryAlert,
  LowStockItem,
  PharmacyDashboard,
  Prescription,
} from "@/types/pharmacy";

/** App "today" — dummy data is anchored here so expiry/waiting values are stable. */
export const TODAY = "2026-07-09";

function daysBetween(from: string, to: string): number {
  const a = new Date(from).getTime();
  const b = new Date(to).getTime();
  return Math.round((b - a) / 86_400_000);
}

/* ---------- Prescription queue ---------- */

export const prescriptions: Prescription[] = [
  {
    id: "RX-3001",
    patientName: "Chidi Okonkwo",
    mrn: "CGT-26-004821",
    age: 34,
    gender: "Male",
    ward: null,
    patientType: "outpatient",
    priority: "urgent",
    prescriber: "Dr. Aisha Bello",
    createdAt: "2026-07-09 09:12",
    waitingMins: 18,
    status: "pending",
    allergies: ["Penicillin"],
    clinicalNotes: "Acute tonsillitis. Rule out strep. Review in 5 days.",
    drugs: [
      {
        id: "L1",
        name: "Amoxicillin 500mg",
        dose: "500mg",
        route: "Oral",
        frequency: "TDS",
        duration: "5 days",
        quantity: 15,
        controlled: false,
        outsourced: false,
        instructions: "Take after meals.",
      },
      {
        id: "L2",
        name: "Paracetamol 500mg",
        dose: "1g",
        route: "Oral",
        frequency: "QDS PRN",
        duration: "3 days",
        quantity: 12,
        controlled: false,
        outsourced: false,
      },
    ],
    interactions: [
      {
        severity: "minor",
        pair: "Amoxicillin + Paracetamol",
        description: "No clinically significant interaction expected.",
      },
    ],
  },
  {
    id: "RX-3002",
    patientName: "Ngozi Umeh",
    mrn: "CGT-26-004777",
    age: 58,
    gender: "Female",
    ward: "Male Medical Ward",
    patientType: "inpatient",
    priority: "emergency",
    prescriber: "Dr. Femi Adeyemi",
    createdAt: "2026-07-09 08:40",
    waitingMins: 50,
    status: "pending",
    allergies: [],
    clinicalNotes: "Post-op analgesia. Monitor respiratory rate.",
    drugs: [
      {
        id: "L1",
        name: "Morphine 10mg/ml",
        dose: "5mg",
        route: "IV",
        frequency: "4-hourly PRN",
        duration: "48 hours",
        quantity: 6,
        controlled: true,
        outsourced: false,
        instructions: "Controlled — dual sign-off required.",
      },
      {
        id: "L2",
        name: "Ibuprofen 400mg",
        dose: "400mg",
        route: "Oral",
        frequency: "TDS",
        duration: "5 days",
        quantity: 15,
        controlled: false,
        outsourced: false,
      },
    ],
    interactions: [
      {
        severity: "major",
        pair: "Warfarin + Ibuprofen",
        description:
          "Increased bleeding risk. Patient is on warfarin — review before dispensing NSAID.",
      },
    ],
  },
  {
    id: "RX-3003",
    patientName: "Emeka Balogun",
    mrn: "CGT-26-004690",
    age: 45,
    gender: "Male",
    ward: null,
    patientType: "outpatient",
    priority: "routine",
    prescriber: "Dr. Chinedu Okafor",
    createdAt: "2026-07-09 09:30",
    waitingMins: 6,
    status: "pending",
    allergies: [],
    clinicalNotes: "Hypertension follow-up. Stable.",
    drugs: [
      {
        id: "L1",
        name: "Amlodipine 5mg",
        dose: "5mg",
        route: "Oral",
        frequency: "OD",
        duration: "30 days",
        quantity: 30,
        controlled: false,
        outsourced: false,
      },
    ],
    interactions: [],
  },
  {
    id: "RX-3004",
    patientName: "Fatima Yusuf",
    mrn: "CGT-26-004655",
    age: 6,
    gender: "Female",
    ward: "Paediatric Ward",
    patientType: "inpatient",
    priority: "urgent",
    prescriber: "Dr. Ngozi Eze",
    createdAt: "2026-07-09 08:05",
    waitingMins: 85,
    status: "pending",
    allergies: ["Sulfa drugs"],
    clinicalNotes: "Uncomplicated malaria. Weight 20kg.",
    drugs: [
      {
        id: "L1",
        name: "Artemether/Lumefantrine 20/120mg",
        dose: "Per weight band",
        route: "Oral",
        frequency: "BD",
        duration: "3 days",
        quantity: 12,
        controlled: false,
        outsourced: false,
      },
    ],
    interactions: [],
  },
  {
    id: "RX-3005",
    patientName: "Tunde Adewale",
    mrn: "CGT-26-004601",
    age: 62,
    gender: "Male",
    ward: null,
    patientType: "outpatient",
    priority: "routine",
    prescriber: "Dr. Aisha Bello",
    createdAt: "2026-07-09 07:55",
    waitingMins: 95,
    status: "pending",
    allergies: [],
    clinicalNotes: "Type 2 diabetes. Add specialist eye-drop (not stocked).",
    drugs: [
      {
        id: "L1",
        name: "Metformin 500mg",
        dose: "500mg",
        route: "Oral",
        frequency: "BD",
        duration: "30 days",
        quantity: 60,
        controlled: false,
        outsourced: false,
      },
      {
        id: "L2",
        name: "Latanoprost 0.005% eye drops",
        dose: "1 drop",
        route: "Ophthalmic",
        frequency: "Nocte",
        duration: "30 days",
        quantity: 1,
        controlled: false,
        outsourced: true,
        instructions: "Not stocked — patient to source externally.",
      },
    ],
    interactions: [],
  },
];

/* ---------- Inventory ---------- */

export const drugs: Drug[] = [
  {
    id: "DRG-01",
    name: "Amoxil",
    generic: "Amoxicillin 500mg",
    category: "Antibiotic",
    formulation: "Capsule",
    unit: "capsules",
    stock: 420,
    minStock: 100,
    maxStock: 800,
    reorderQty: 500,
    controlled: false,
    location: "outpatient",
    batches: [
      { batchNo: "AMX-2405", expiry: "2026-07-25", quantity: 120 },
      { batchNo: "AMX-2501", expiry: "2027-03-31", quantity: 300 },
    ],
    movements: [
      { id: "M1", type: "receipt", qty: 500, date: "2026-05-02", reference: "GRN-8841" },
      { id: "M2", type: "issue", qty: 80, date: "2026-06-18", reference: "RX-2988" },
    ],
  },
  {
    id: "DRG-02",
    name: "Panadol",
    generic: "Paracetamol 500mg",
    category: "Analgesic",
    formulation: "Tablet",
    unit: "tablets",
    stock: 1300,
    minStock: 300,
    maxStock: 2500,
    reorderQty: 1000,
    controlled: false,
    location: "outpatient",
    batches: [{ batchNo: "PCM-2412", expiry: "2027-09-30", quantity: 1300 }],
    movements: [
      { id: "M1", type: "receipt", qty: 1500, date: "2026-04-10", reference: "GRN-8720" },
      { id: "M2", type: "issue", qty: 200, date: "2026-07-01", reference: "RX-2990" },
    ],
  },
  {
    id: "DRG-03",
    name: "Glucophage",
    generic: "Metformin 500mg",
    category: "Antidiabetic",
    formulation: "Tablet",
    unit: "tablets",
    stock: 240,
    minStock: 150,
    maxStock: 900,
    reorderQty: 600,
    controlled: false,
    location: "outpatient",
    batches: [{ batchNo: "MET-2503", expiry: "2027-06-30", quantity: 240 }],
    movements: [{ id: "M1", type: "receipt", qty: 600, date: "2026-03-15", reference: "GRN-8600" }],
  },
  {
    id: "DRG-04",
    name: "Morphine sulfate",
    generic: "Morphine 10mg/ml",
    category: "Opioid analgesic",
    formulation: "Injection",
    unit: "ampoules",
    stock: 18,
    minStock: 25,
    maxStock: 100,
    reorderQty: 50,
    controlled: true,
    location: "store",
    batches: [{ batchNo: "MOR-2502", expiry: "2027-01-31", quantity: 18 }],
    movements: [
      { id: "M1", type: "receipt", qty: 50, date: "2026-02-01", reference: "GRN-8410" },
      { id: "M2", type: "issue", qty: 32, date: "2026-06-30", reference: "CD-1180" },
    ],
  },
  {
    id: "DRG-05",
    name: "Amlodac",
    generic: "Amlodipine 5mg",
    category: "Antihypertensive",
    formulation: "Tablet",
    unit: "tablets",
    stock: 90,
    minStock: 120,
    maxStock: 700,
    reorderQty: 500,
    controlled: false,
    location: "outpatient",
    batches: [
      { batchNo: "AML-2311", expiry: "2026-06-30", quantity: 30 },
      { batchNo: "AML-2504", expiry: "2027-08-31", quantity: 60 },
    ],
    movements: [{ id: "M1", type: "issue", qty: 40, date: "2026-07-02", reference: "RX-2995" }],
  },
  {
    id: "DRG-06",
    name: "Rocephin",
    generic: "Ceftriaxone 1g",
    category: "Antibiotic",
    formulation: "Injection",
    unit: "vials",
    stock: 22,
    minStock: 40,
    maxStock: 200,
    reorderQty: 100,
    controlled: false,
    location: "emergency",
    batches: [{ batchNo: "CEF-2501", expiry: "2027-02-28", quantity: 22 }],
    movements: [{ id: "M1", type: "receipt", qty: 100, date: "2026-04-20", reference: "GRN-8755" }],
  },
  {
    id: "DRG-07",
    name: "Coartem",
    generic: "Artemether/Lumefantrine 20/120mg",
    category: "Antimalarial",
    formulation: "Tablet",
    unit: "tablets",
    stock: 360,
    minStock: 100,
    maxStock: 800,
    reorderQty: 500,
    controlled: false,
    location: "outpatient",
    batches: [{ batchNo: "ACT-2408", expiry: "2026-08-05", quantity: 360 }],
    movements: [{ id: "M1", type: "receipt", qty: 500, date: "2026-05-30", reference: "GRN-8810" }],
  },
  {
    id: "DRG-08",
    name: "Valium",
    generic: "Diazepam 5mg",
    category: "Benzodiazepine",
    formulation: "Tablet",
    unit: "tablets",
    stock: 140,
    minStock: 50,
    maxStock: 300,
    reorderQty: 200,
    controlled: true,
    location: "store",
    batches: [{ batchNo: "DZP-2502", expiry: "2027-05-31", quantity: 140 }],
    movements: [{ id: "M1", type: "receipt", qty: 200, date: "2026-03-01", reference: "GRN-8500" }],
  },
];

/* ---------- History, controlled register, returns ---------- */

export const dispensingHistory: DispensingRecord[] = [
  {
    id: "DSP-7701",
    date: "2026-07-09 08:20",
    patientName: "Adaeze Nwosu",
    mrn: "CGT-26-004500",
    drug: "Paracetamol 500mg",
    quantity: 20,
    batchNo: "PCM-2412",
    pharmacist: "Tunde Bello",
    prescriber: "Dr. Chinedu Okafor",
    status: "dispensed",
  },
  {
    id: "DSP-7700",
    date: "2026-07-09 08:05",
    patientName: "Ibrahim Sani",
    mrn: "CGT-26-004488",
    drug: "Amoxicillin 500mg",
    quantity: 15,
    batchNo: "AMX-2501",
    pharmacist: "Tunde Bello",
    prescriber: "Dr. Aisha Bello",
    status: "dispensed",
  },
  {
    id: "DSP-7698",
    date: "2026-07-08 16:40",
    patientName: "Grace Eze",
    mrn: "CGT-26-004320",
    drug: "Metformin 500mg",
    quantity: 30,
    batchNo: "MET-2503",
    pharmacist: "Bunmi Ade",
    prescriber: "Dr. Aisha Bello",
    status: "partial",
  },
  {
    id: "DSP-7695",
    date: "2026-07-08 14:10",
    patientName: "Sadiq Musa",
    mrn: "CGT-26-004299",
    drug: "Latanoprost 0.005% eye drops",
    quantity: 0,
    batchNo: "—",
    pharmacist: "Tunde Bello",
    prescriber: "Dr. Femi Adeyemi",
    status: "outsourced",
  },
  {
    id: "DSP-7690",
    date: "2026-07-08 11:25",
    patientName: "Ngozi Umeh",
    mrn: "CGT-26-004777",
    drug: "Morphine 10mg/ml",
    quantity: 4,
    batchNo: "MOR-2502",
    pharmacist: "Tunde Bello",
    prescriber: "Dr. Femi Adeyemi",
    status: "dispensed",
  },
];

export const controlledLog: ControlledLogEntry[] = [
  {
    id: "CD-1182",
    date: "2026-07-08 11:25",
    drug: "Morphine 10mg/ml",
    quantity: 4,
    patientName: "Ngozi Umeh",
    pharmacist: "Tunde Bello",
    witness: "Bunmi Ade",
    reason: "Post-operative analgesia",
    balanceAfter: 18,
  },
  {
    id: "CD-1180",
    date: "2026-06-30 09:10",
    drug: "Morphine 10mg/ml",
    quantity: 6,
    patientName: "Sefiu Lawal",
    pharmacist: "Bunmi Ade",
    witness: "Tunde Bello",
    reason: "Severe pain — oncology",
    balanceAfter: 22,
  },
  {
    id: "CD-1175",
    date: "2026-06-22 15:45",
    drug: "Diazepam 5mg",
    quantity: 10,
    patientName: "Chika Obi",
    pharmacist: "Tunde Bello",
    witness: "Bunmi Ade",
    reason: "Status epilepticus protocol",
    balanceAfter: 140,
  },
];

export const drugReturns: DrugReturn[] = [
  {
    id: "RET-540",
    date: "2026-07-07 13:00",
    drug: "Ceftriaxone 1g",
    quantity: 3,
    batchNo: "CEF-2501",
    reason: "Treatment changed by physician",
    returnedBy: "Nurse — Male Medical Ward",
    ward: "Male Medical Ward",
  },
  {
    id: "RET-533",
    date: "2026-07-05 10:30",
    drug: "Amlodipine 5mg",
    quantity: 28,
    batchNo: "AML-2504",
    reason: "Patient deceased",
    returnedBy: "Nurse — Female Medical Ward",
    ward: "Female Medical Ward",
  },
];

/* ---------- Derived lists + dashboard ---------- */

export function buildExpiryAlerts(): ExpiryAlert[] {
  const out: ExpiryAlert[] = [];
  for (const d of drugs) {
    for (const b of d.batches) {
      const daysLeft = daysBetween(TODAY, b.expiry);
      if (daysLeft <= 30) {
        out.push({
          drug: d.generic,
          batchNo: b.batchNo,
          expiry: b.expiry,
          quantity: b.quantity,
          daysLeft,
        });
      }
    }
  }
  return out.sort((a, b) => a.daysLeft - b.daysLeft);
}

export function buildLowStock(): LowStockItem[] {
  return drugs
    .filter((d) => d.stock < d.minStock)
    .map((d) => ({
      drug: d.generic,
      current: d.stock,
      minStock: d.minStock,
      reorderQty: d.reorderQty,
      unit: d.unit,
    }));
}

export function buildDashboard(): PharmacyDashboard {
  const pending = prescriptions.filter((p) => p.status === "pending");
  const expiry = buildExpiryAlerts();
  const lowStock = buildLowStock();
  return {
    pendingOutpatient: pending.filter((p) => p.patientType === "outpatient").length,
    pendingInpatient: pending.filter((p) => p.patientType === "inpatient").length,
    pendingEmergency: pending.filter((p) => p.patientType === "emergency").length,
    nearExpiryCount: expiry.filter((e) => e.daysLeft >= 0).length,
    expiredCount: expiry.filter((e) => e.daysLeft < 0).length,
    lowStockCount: lowStock.length,
    dispensedToday: dispensingHistory.filter((r) => r.date.startsWith(TODAY)).length,
    topOfQueue: [...pending].sort((a, b) => b.waitingMins - a.waitingMins).slice(0, 4),
    lowStock,
    expiry,
  };
}
