"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";

export type TextScale = "normal" | "large" | "xlarge";

interface AccessibilityContextValue {
  textScale: TextScale;
  highContrast: boolean;
  reducedMotion: boolean;
  setTextScale: (scale: TextScale) => void;
  setHighContrast: (enabled: boolean) => void;
  setReducedMotion: (enabled: boolean) => void;
  resetPreferences: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextValue | undefined>(
  undefined
);

const STORAGE_KEY = "resolvex-a11y";
const LEGACY_STORAGE_KEY = "jansetu-a11y";

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [textScale, setTextScaleState] = useState<TextScale>("normal");
  const [highContrast, setHighContrastState] = useState(false);
  const [reducedMotion, setReducedMotionState] = useState(false);

  const syncDom = useCallback(
    (scale: TextScale, contrast: boolean, motion: boolean) => {
      const root = document.documentElement;
      root.setAttribute("data-text-scale", scale);
      root.classList.toggle("high-contrast", contrast);
      root.setAttribute("data-reduced-motion", motion ? "true" : "false");
    },
    []
  );

  useEffect(() => {
    try {
      let raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
        if (legacy) {
          localStorage.setItem(STORAGE_KEY, legacy);
          raw = legacy;
        }
      }
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<{
          textScale: TextScale;
          highContrast: boolean;
          reducedMotion: boolean;
        }>;
        const scale =
          parsed.textScale === "large" || parsed.textScale === "xlarge"
            ? parsed.textScale
            : "normal";
        const contrast = Boolean(parsed.highContrast);
        const motion = Boolean(parsed.reducedMotion);
        setTextScaleState(scale);
        setHighContrastState(contrast);
        setReducedMotionState(motion);
        syncDom(scale, contrast, motion);
        return;
      }
    } catch {
      // Ignore malformed storage
    }
    const systemReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    setReducedMotionState(systemReduced);
    syncDom("normal", false, systemReduced);
  }, [syncDom]);

  const persist = useCallback(
    (scale: TextScale, contrast: boolean, motion: boolean) => {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          textScale: scale,
          highContrast: contrast,
          reducedMotion: motion,
        })
      );
      syncDom(scale, contrast, motion);
    },
    [syncDom]
  );

  const setTextScale = useCallback(
    (scale: TextScale) => {
      setTextScaleState(scale);
      persist(scale, highContrast, reducedMotion);
    },
    [highContrast, reducedMotion, persist]
  );

  const setHighContrast = useCallback(
    (enabled: boolean) => {
      setHighContrastState(enabled);
      persist(textScale, enabled, reducedMotion);
    },
    [textScale, reducedMotion, persist]
  );

  const setReducedMotion = useCallback(
    (enabled: boolean) => {
      setReducedMotionState(enabled);
      persist(textScale, highContrast, enabled);
    },
    [textScale, highContrast, persist]
  );

  const resetPreferences = useCallback(() => {
    setTextScaleState("normal");
    setHighContrastState(false);
    setReducedMotionState(false);
    persist("normal", false, false);
  }, [persist]);

  return (
    <AccessibilityContext.Provider
      value={{
        textScale,
        highContrast,
        reducedMotion,
        setTextScale,
        setHighContrast,
        setReducedMotion,
        resetPreferences,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error(
      "useAccessibility must be used within an AccessibilityProvider"
    );
  }
  return ctx;
}
