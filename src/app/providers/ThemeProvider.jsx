import React from "react";
import { ThemeContext } from "./contexts.js";
import { readPref, writePref } from "../../shared/lib/storage.js";

function systemTheme() {
  try {
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function subscribeSystemTheme(onChange) {
  const mq = window.matchMedia?.("(prefers-color-scheme: light)");
  mq?.addEventListener("change", onChange);
  return () => mq?.removeEventListener("change", onChange);
}

export function ThemeProvider({ children }) {
  // Follow the system theme until the user picks one; only a pick is saved.
  const [picked, setPicked] = React.useState(() => readPref("theme", null, ["dark", "light"]));
  const system = React.useSyncExternalStore(subscribeSystemTheme, systemTheme);
  const theme = picked ?? system;

  const setTheme = React.useCallback((next) => {
    setPicked(next);
    writePref("theme", next);
  }, []);
  const [dir, setDir] = React.useState(() => readPref("dir", "ltr", ["ltr", "rtl"]));

  React.useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  React.useEffect(() => {
    writePref("dir", dir);
    document.documentElement.dir = dir;
  }, [dir]);

  const value = React.useMemo(() => ({ theme, setTheme, dir, setDir }), [theme, setTheme, dir]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
