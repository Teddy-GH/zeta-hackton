// providers/AuthProvider.tsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { AppRole } from "../context/auth";

export interface AuthUser {
  userId?: string;
  token?: string;
  userName?: string;
}

export interface AuthContextValue {
  role: AppRole;
  setRole: (r: AppRole) => void;
  user: AuthUser | null;
  setUser: (u: AuthUser | null) => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextValue>({ 
  role: "ANONYMOUS", 
  user: null, 
  setRole: () => {}, 
  setUser: () => {},
  isLoading: true 
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<AppRole>("ANONYMOUS");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load persisted auth
  useEffect(() => {
    try {
      const raw = localStorage.getItem("auth");
      if (raw) {
        const parsed = JSON.parse(raw);
        console.log("Loaded auth from storage:", parsed);
        setUser(parsed.user ?? null);
        setRole(parsed.role ?? "ANONYMOUS");
      }
    } catch (e) {
      console.error("Error loading auth from storage:", e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Persist minimal auth state
  useEffect(() => {
    try {
      const authData = { role, user };
      console.log("Saving auth to storage:", authData);
      localStorage.setItem("auth", JSON.stringify(authData));
    } catch (e) {
      console.error("Error saving auth to storage:", e);
    }
  }, [role, user]);

  const value: AuthContextValue = {
    role,
    setRole,
    user,
    setUser,
    isLoading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);