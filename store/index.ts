import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import balancesReducer from "./balancesSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    balances: balancesReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
