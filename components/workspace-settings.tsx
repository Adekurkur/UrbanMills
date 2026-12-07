"use client";

import { Monitor, Moon, Sun, TableProperties } from "lucide-react";
import { useState } from "react";
import { rowOptions, setPageSize, setTheme, usePageSize, useThemePreference } from "@/lib/preferences";
import { Button, Card } from "./ui/primitives";

const themes = [
  { id: "system", label: "System", icon: Monitor },
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
] as const;

export function WorkspaceSettings() {
  const theme = useThemePreference();
  const rows = usePageSize();
  const [message, setMessage] = useState("");
  const saved = (ok: boolean) => setMessage(ok ? "Preferences saved on this device." : "Browser storage is unavailable. Preferences could not be saved.");

  function reset() {
    const themeSaved = setTheme("system");
    const rowsSaved = setPageSize(rowOptions[0]);
    saved(themeSaved && rowsSaved);
  }

  return <>
    <div className="settings-grid">
      <Card className="settings-card">
        <span className="kpi-icon"><Sun size={19} /></span>
        <h2>Appearance</h2><p>Choose a theme for this workspace.</p>
        <div className="theme-options" role="group" aria-label="Appearance">
          {themes.map(({ id, label, icon: Icon }) =>
            <Button key={id} variant={theme === id ? "default" : "outline"} aria-pressed={theme === id} onClick={() => saved(setTheme(id))}><Icon size={16} />{label}</Button>
          )}
        </div>
      </Card>
      <Card className="settings-card">
        <span className="kpi-icon tone-blue"><TableProperties size={19} /></span>
        <h2>Reporting preferences</h2><p>Set the default number of rows shown in dashboard and module tables.</p>
        <label className="settings-select"><span>Rows per page</span><select value={rows} onChange={(event) => saved(setPageSize(Number(event.target.value)))}>{rowOptions.map((size) => <option key={size} value={size}>{size}</option>)}</select></label>
        <dl className="settings-facts"><div><dt>Reporting locale</dt><dd>Indonesian (id-ID)</dd></div><div><dt>Reporting currency</dt><dd>Indonesian rupiah (IDR)</dd></div></dl>
      </Card>
    </div>
    <div className="settings-footer"><Button variant="outline" onClick={reset}>Restore defaults</Button><span role="status">{message}</span></div>
  </>;
}
