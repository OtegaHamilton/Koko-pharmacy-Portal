/* Domain types for the Pharmacy module (PRD §7). */

export type Priority = "routine" | "urgent" | "emergency";
export type PatientType = "outpatient" | "inpatient" | "emergency";
export type PrescriptionStatus = "pending" | "partial" | "dispensed" | "outsourced";

export interface DrugLine {
  id: string;
  name: string; // e.g. "Amoxicillin 500mg"
  dose: string;
  route: string;
  frequency: string;
  duration: string;
  quantity: number; // ordered quantity
  controlled: boolean;
  outsourced: boolean;
  instructions?: string;
}

export interface InteractionAlert {
  severity: "major" | "moderate" | "minor";
  pair: string; // "Warfarin + Ibuprofen"
  description: string;
}

export interface Prescription {
  id: string;
  patientName: string;
  mrn: string;
  age: number;
  gender: string;
  ward: string | null; // inpatient ward, null for outpatient
  patientType: PatientType;
  priority: Priority;
  prescriber: string;
  createdAt: string; // yyyy-mm-dd HH:mm
  waitingMins: number;
  status: PrescriptionStatus;
  allergies: string[];
  clinicalNotes: string;
  drugs: DrugLine[];
  interactions: InteractionAlert[];
}

export type MovementType = "receipt" | "issue" | "return" | "adjustment";

export interface StockMovement {
  id: string;
  type: MovementType;
  qty: number;
  date: string;
  reference: string;
}

export interface Batch {
  batchNo: string;
  expiry: string; // yyyy-mm-dd
  quantity: number;
}

export type StockStatus = "ok" | "low" | "out";

export interface Drug {
  id: string;
  name: string; // brand
  generic: string;
  category: string;
  formulation: string;
  unit: string;
  stock: number;
  minStock: number;
  maxStock: number;
  reorderQty: number;
  controlled: boolean;
  location: "outpatient" | "inpatient" | "emergency" | "store";
  batches: Batch[];
  movements: StockMovement[];
}

export interface DispensingRecord {
  id: string;
  date: string; // yyyy-mm-dd HH:mm
  patientName: string;
  mrn: string;
  drug: string;
  quantity: number;
  batchNo: string;
  pharmacist: string;
  prescriber: string;
  status: "dispensed" | "partial" | "outsourced";
}

export interface ControlledLogEntry {
  id: string;
  date: string;
  drug: string;
  quantity: number;
  patientName: string;
  pharmacist: string;
  witness: string; // second authorising pharmacist
  reason: string;
  balanceAfter: number;
}

export interface DrugReturn {
  id: string;
  date: string;
  drug: string;
  quantity: number;
  batchNo: string;
  reason: string;
  returnedBy: string;
  ward: string | null;
}

export interface ExpiryAlert {
  drug: string;
  batchNo: string;
  expiry: string;
  quantity: number;
  daysLeft: number; // negative = expired
}

export interface LowStockItem {
  drug: string;
  current: number;
  minStock: number;
  reorderQty: number;
  unit: string;
}

export interface PharmacyDashboard {
  pendingOutpatient: number;
  pendingInpatient: number;
  pendingEmergency: number;
  nearExpiryCount: number;
  expiredCount: number;
  lowStockCount: number;
  dispensedToday: number;
  topOfQueue: Prescription[];
  lowStock: LowStockItem[];
  expiry: ExpiryAlert[];
}
