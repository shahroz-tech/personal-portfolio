"use client";

import React, { createContext, useCallback, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { MotionConfig } from "motion/react";
import type { DesignStyle, ThemeMode } from "@/lib/types";

interface SiteContextValue {
  theme: ThemeMode;
  design: DesignStyle;
  motionOn: boolean;
  allowDesignSwitch: boolean;
  allowMotionToggle: boolean;
  setTheme: (t: ThemeMode) => void;
  toggleTheme: () => void;
  setDesign: (d: DesignStyle) => void;
  setMotionOn: (m: boolean) => void;
  toggleMotion: () => void;
  cmdOpen: boolean;
  setCmdOpen: (open: boolean) => void;
}

const SiteContext = createContext<SiteContextValue | null>(null);

function subscribeHtmlAttr(cb: () => void) {
  if (typeof document === "undefined") return () => {};
  const observer = new MutationObserver(cb);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme", "data-design", "data-motion"],
  });
  return () => observer.disconnect();
}

export function SiteProvider({
  children,
  defaultDesign,
  allowDesignSwitch,
  defaultTheme,
  defaultMotion,
  allowMotionToggle,
}: {
  children: React.ReactNode;
  defaultDesign: DesignStyle;
  allowDesignSwitch: boolean;
  defaultTheme: ThemeMode;
  defaultMotion: boolean;
  allowMotionToggle: boolean;
}) {
  const [cmdOpen, setCmdOpen] = useState(false);

  const theme = useSyncExternalStore<ThemeMode>(
    subscribeHtmlAttr,
    () => {
      const t = document.documentElement.getAttribute("data-theme");
      return t === "dark" || t === "light" ? t : defaultTheme;
    },
    () => defaultTheme
  );

  const design = useSyncExternalStore<DesignStyle>(
    subscribeHtmlAttr,
    () => {
      if (!allowDesignSwitch) return defaultDesign;
      const d = document.documentElement.getAttribute("data-design");
      return d === "hybrid" || d === "mono" || d === "swiss" || d === "glass" ? d : defaultDesign;
    },
    () => defaultDesign
  );

  const motionOn = useSyncExternalStore<boolean>(
    subscribeHtmlAttr,
    () => {
      if (!allowMotionToggle) return defaultMotion;
      const m = document.documentElement.getAttribute("data-motion");
      return m === "on" ? true : m === "off" ? false : defaultMotion;
    },
    () => defaultMotion
  );

  // Keep DOM locked to admin-enforced defaults when visitor switches are disabled
  useEffect(() => {
    if (!allowDesignSwitch) {
      document.documentElement.setAttribute("data-design", defaultDesign);
    }
    if (!allowMotionToggle) {
      document.documentElement.setAttribute("data-motion", defaultMotion ? "on" : "off");
    }
  }, [allowDesignSwitch, allowMotionToggle, defaultDesign, defaultMotion]);

  // Global Cmd/Ctrl + K listener
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const setTheme = useCallback((t: ThemeMode) => {
    document.documentElement.setAttribute("data-theme", t);
    try {
      localStorage.setItem("portfolio_theme", t);
    } catch {}
  }, []);

  const setDesign = useCallback((d: DesignStyle) => {
    document.documentElement.setAttribute("data-design", d);
    try {
      localStorage.setItem("portfolio_design", d);
    } catch {}
  }, []);

  const setMotionOn = useCallback((m: boolean) => {
    document.documentElement.setAttribute("data-motion", m ? "on" : "off");
    try {
      localStorage.setItem("portfolio_motion", m ? "on" : "off");
    } catch {}
  }, []);

  return (
    <SiteContext.Provider
      value={{
        theme,
        design,
        motionOn,
        allowDesignSwitch,
        allowMotionToggle,
        setTheme,
        toggleTheme: () => setTheme(theme === "dark" ? "light" : "dark"),
        setDesign,
        setMotionOn,
        toggleMotion: () => setMotionOn(!motionOn),
        cmdOpen,
        setCmdOpen,
      }}
    >
      <MotionConfig reducedMotion={motionOn ? "user" : "always"}>{children}</MotionConfig>
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSite must be used inside SiteProvider");
  return ctx;
}
