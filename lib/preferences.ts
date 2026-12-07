"use client";

import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark" | "system";
const themeKey = "marketing-hub-theme";
const rowKey = "marketing-hub-report-rows";
const eventName = "marketing-hub-preference";
export const rowOptions = [6, 12, 24];

function stored(key: string) {
  try { return window.localStorage.getItem(key); } catch { return null; }
}

function save(key: string, value: string) {
  window.localStorage.setItem(key, value);
  window.dispatchEvent(new Event(eventName));
}

function theme(): Theme {
  const value = stored(themeKey);
  return value === "dark" || value === "light" ? value : "system";
}

function resolvedTheme(value: Theme) {
  if (value !== "system") return value;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function syncTheme() {
  document.documentElement.dataset.theme = resolvedTheme(theme());
}

export function setTheme(value: Theme) {
  document.documentElement.dataset.theme = resolvedTheme(value);
  try { save(themeKey, value); } catch { return false; }
  return true;
}

export function setPageSize(value: number) {
  try { save(rowKey, String(value)); } catch { return false; }
  return true;
}

export function subscribePreferences(callback: () => void) {
  window.addEventListener(eventName, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(eventName, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useThemePreference() {
  return useSyncExternalStore(subscribePreferences, theme, () => "system");
}

export function usePageSize() {
  return useSyncExternalStore(subscribePreferences, () => {
    const value = Number(stored(rowKey));
    return rowOptions.includes(value) ? value : rowOptions[0];
  }, () => rowOptions[0]);
}
