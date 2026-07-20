"use client";

import { useQuery } from "@tanstack/react-query";
import * as rx from "@/lib/api/pharmacy";

export const useDashboard = () =>
  useQuery({ queryKey: ["dashboard"], queryFn: rx.getDashboard });

export const usePrescriptions = () =>
  useQuery({ queryKey: ["prescriptions"], queryFn: rx.getPrescriptions });

export const usePrescription = (id: string) =>
  useQuery({ queryKey: ["prescription", id], queryFn: () => rx.getPrescription(id) });

export const useDrugs = () =>
  useQuery({ queryKey: ["drugs"], queryFn: rx.getDrugs });

export const useDrug = (id: string) =>
  useQuery({ queryKey: ["drug", id], queryFn: () => rx.getDrug(id) });

export const useDispensingHistory = () =>
  useQuery({ queryKey: ["history"], queryFn: rx.getDispensingHistory });

export const useControlledLog = () =>
  useQuery({ queryKey: ["controlled"], queryFn: rx.getControlledLog });

export const useReturns = () =>
  useQuery({ queryKey: ["returns"], queryFn: rx.getReturns });

export const useExpiryAlerts = () =>
  useQuery({ queryKey: ["expiry"], queryFn: rx.getExpiryAlerts });

export const useLowStock = () =>
  useQuery({ queryKey: ["low-stock"], queryFn: rx.getLowStock });

export const usePatients = () =>
  useQuery({ queryKey: ["patients"], queryFn: rx.getPatients });
