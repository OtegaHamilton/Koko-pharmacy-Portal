import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface PendingBalance {
  id: string;
  patientName: string;
  mrn: string;
  drug: string;
  remainingQty: number;
  unit: string;
  createdAt: string;
  notified: boolean;
}

interface BalancesState {
  items: PendingBalance[];
}

// Seed with a couple of demo balances so the Dashboard widget isn't empty
// before anyone has actually done a partial dispense in this session.
const initialState: BalancesState = {
  items: [
    {
      id: "PB-1",
      patientName: "Grace Eze",
      mrn: "CGT-26-004320",
      drug: "Metformin 500mg",
      remainingQty: 10,
      unit: "tablets",
      createdAt: "2026-07-08 16:40",
      notified: false,
    },
  ],
};

const balancesSlice = createSlice({
  name: "balances",
  initialState,
  reducers: {
    addBalance: {
      prepare: (payload: Omit<PendingBalance, "id" | "notified" | "createdAt">) => ({
        payload: {
          ...payload,
          id: `PB-${Date.now()}`,
          notified: false,
          createdAt: new Date().toLocaleString("en-GB"),
        },
      }),
      reducer: (state, action: PayloadAction<PendingBalance>) => {
        state.items.unshift(action.payload);
      },
    },
    markNotified(state, action: PayloadAction<string>) {
      const item = state.items.find((b) => b.id === action.payload);
      if (item) item.notified = true;
    },
    resolveBalance(state, action: PayloadAction<string>) {
      state.items = state.items.filter((b) => b.id !== action.payload);
    },
  },
});

export const { addBalance, markNotified, resolveBalance } = balancesSlice.actions;
export default balancesSlice.reducer;
