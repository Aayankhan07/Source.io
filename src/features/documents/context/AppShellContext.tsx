"use client";

import { createContext, useContext, useState, ReactNode } from "react";

type AppShellContextType = {
  openUpload: () => void;
  openMobileNav: () => void;
  copilotOpen: boolean;
  setCopilotOpen: (open: boolean) => void;
  openSearch: () => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
};

const AppShellContext = createContext<AppShellContextType>({
  openUpload: () => {},
  openMobileNav: () => {},
  copilotOpen: false,
  setCopilotOpen: () => {},
  openSearch: () => {},
  searchOpen: false,
  setSearchOpen: () => {},
});

export function AppShellProvider({
  children,
  onUpload,
  onMobileNav,
}: {
  children: ReactNode;
  onUpload: () => void;
  onMobileNav: () => void;
}) {
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <AppShellContext.Provider
      value={{
        openUpload: onUpload,
        openMobileNav: onMobileNav,
        copilotOpen,
        setCopilotOpen,
        openSearch: () => setSearchOpen(true),
        searchOpen,
        setSearchOpen,
      }}
    >
      {children}
    </AppShellContext.Provider>
  );
}

export function useAppShell() {
  return useContext(AppShellContext);
}