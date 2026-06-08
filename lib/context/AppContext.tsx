"use client";

import { createContext, useContext, useState, ReactNode } from "react";

interface User {
  email: string;
  nickname: string;
}

interface AppContextType {
  user: User | null;
  login: () => void;
  logout: () => void;
  updateNickname: (nickname: string) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = () => setUser(null);
  const logout = () => setUser(null);
  const updateNickname = (nickname: string) => setUser((prev) => (prev ? { ...prev, nickname } : prev));

  return (
    <AppContext.Provider value={{ user, login, logout, updateNickname }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
