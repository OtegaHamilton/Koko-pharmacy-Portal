import { api } from "./client";
import { USE_MOCK } from "@/lib/config";
import * as mock from "@/lib/mock/pharmacyData";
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

function delay<T>(value: T, ms = 500): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

/** Dummy data in mock mode, otherwise GET the endpoint on the existing backend. */
async function get<T>(endpoint: string, mockValue: T): Promise<T> {
  if (USE_MOCK) return delay(mockValue);
  const { data } = await api.get<T>(endpoint);
  return data;
}

export const getDashboard = () =>
  get<PharmacyDashboard>("/pharmacy/dashboard", mock.buildDashboard());

export const getPrescriptions = () =>
  get<Prescription[]>("/pharmacy/prescriptions", mock.prescriptions);

export const getPrescription = (id: string) =>
  get<Prescription | undefined>(
    `/pharmacy/prescriptions/${id}`,
    mock.prescriptions.find((p) => p.id === id),
  );

export const getDrugs = () => get<Drug[]>("/pharmacy/inventory", mock.drugs);

export const getDrug = (id: string) =>
  get<Drug | undefined>(
    `/pharmacy/inventory/${id}`,
    mock.drugs.find((d) => d.id === id),
  );

export const getDispensingHistory = () =>
  get<DispensingRecord[]>("/pharmacy/history", mock.dispensingHistory);

export const getControlledLog = () =>
  get<ControlledLogEntry[]>("/pharmacy/controlled", mock.controlledLog);

export const getReturns = () =>
  get<DrugReturn[]>("/pharmacy/returns", mock.drugReturns);

export const getExpiryAlerts = () =>
  get<ExpiryAlert[]>("/pharmacy/expiry", mock.buildExpiryAlerts());

export const getLowStock = () =>
  get<LowStockItem[]>("/pharmacy/low-stock", mock.buildLowStock());

export interface PatientRef {
  name: string;
  mrn: string;
}

/** Unique patients seen in the pharmacy's prescriptions + dispensing history. */
export const getPatients = () => {
  const map = new Map<string, string>();
  mock.prescriptions.forEach((p) => map.set(p.mrn, p.patientName));
  mock.dispensingHistory.forEach((r) => map.set(r.mrn, r.patientName));
  const list = Array.from(map.entries()).map(([mrn, name]) => ({ mrn, name }));
  return get<PatientRef[]>("/pharmacy/patients", list);
};
