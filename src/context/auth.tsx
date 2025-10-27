import React, { createContext, useContext } from "react";

export type AppRole = "super_admin" | "fraud_analyst" ;

export interface AuthContextValue {
  role: AppRole;
  setRole?: (r: AppRole) => void;
  // additional fields (user) can be added if needed
}

export const AuthContext = createContext<AuthContextValue>({ role: "fraud_analyst" });

export const useAuth = () => useContext(AuthContext);
