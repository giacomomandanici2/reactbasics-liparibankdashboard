import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import accountReducer from "./slices/accountSlice";

// Lo store è il cuore di Redux: contiene lo stato globale dell'applicazione e permette di inviare azioni per modificarlo. In questo caso, lo store è configurato con due slice: auth e accounts, che gestiscono rispettivamente l'autenticazione e i conti bancari.
export const store = configureStore({
  reducer: {
    auth: authReducer,
    accounts: accountReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
