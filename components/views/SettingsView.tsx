"use client";

import * as React from "react";
import { Download, Upload, CalendarDays } from "lucide-react";
import { useStore } from "@/contexts/StoreProvider";

function Toggle({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      role="switch"
      aria-checked={on}
      style={{ width: 46, height: 27, borderRadius: 14, background: on ? "var(--accent)" : "var(--surface3)", position: "relative", transition: "background .2s", flex: "none" }}
    >
      <span style={{ position: "absolute", top: 3, left: on ? 22 : 3, width: 21, height: 21, borderRadius: "50%", background: "#fff", transition: "left .2s", boxShadow: "0 1px 3px rgba(0,0,0,.2)" }} />
    </button>
  );
}

const segBtn = (on: boolean): React.CSSProperties => ({
  padding: "7px 16px",
  borderRadius: 8,
  fontSize: 13,
  fontWeight: on ? 600 : 500,
  background: on ? "var(--surface)" : "transparent",
  color: on ? "var(--text)" : "var(--muted)",
  boxShadow: on ? "var(--shadow)" : "none",
});

const dataBtn: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 7,
  background: "var(--surface2)",
  border: "1px solid var(--border)",
  borderRadius: 11,
  padding: "10px 15px",
  fontSize: 13,
  fontWeight: 550,
};

export function SettingsView() {
  const store = useStore();
  const { db, setTheme, onToggleMute, toggleNotif, testNotif, exportData, importData, advanceDay, resetData } = store;
  const dark = db.settings.theme === "dark";
  const muted = db.settings.muted;

  const notifRows: [("morning" | "afternoon" | "evening"), string, string][] = [
    ["morning", "Morning planning", "8:00 AM"],
    ["afternoon", "Afternoon check-in", "1:00 PM"],
    ["evening", "Evening review", "8:30 PM"],
  ];

  return (
    <div>
      <h1 style={{ fontSize: 30, fontWeight: 680, letterSpacing: "-.03em", margin: 0 }}>Settings</h1>

      <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 24, maxWidth: 560 }}>
        {/* Appearance */}
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 18, padding: "8px 20px", boxShadow: "var(--shadow)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 0", borderBottom: "1px solid var(--border)" }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 550 }}>Theme</div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 1 }}>Light or dark appearance</div>
            </div>
            <div style={{ display: "flex", background: "var(--surface2)", borderRadius: 10, padding: 3 }}>
              <button onClick={() => setTheme("light")} style={segBtn(!dark)}>Light</button>
              <button onClick={() => setTheme("dark")} style={segBtn(dark)}>Dark</button>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 0" }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 550 }}>Sound effects</div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 1 }}>Playful boops on completion</div>
            </div>
            <Toggle on={!muted} onClick={onToggleMute} />
          </div>
        </div>

        {/* Reminders */}
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 18, padding: "8px 20px", boxShadow: "var(--shadow)" }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "var(--muted)", textTransform: "uppercase", letterSpacing: ".05em", padding: "14px 0 4px" }}>Reminders</div>
          {notifRows.map(([k, label, time]) => (
            <div key={k} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "13px 0", borderTop: "1px solid var(--border)" }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 550 }}>{label}</div>
                <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 1 }}>{time}</div>
              </div>
              <Toggle on={db.settings.notif[k]} onClick={() => toggleNotif(k)} />
            </div>
          ))}
          <div style={{ padding: "13px 0", borderTop: "1px solid var(--border)" }}>
            <button onClick={testNotif} style={{ fontSize: 13, fontWeight: 600, color: "var(--accent)" }}>Send a test notification</button>
          </div>
        </div>

        {/* Data */}
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 18, padding: 20, boxShadow: "var(--shadow)" }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 14 }}>Your data</div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button onClick={exportData} style={dataBtn}><Download size={16} />Export JSON</button>
            <button onClick={importData} style={dataBtn}><Upload size={16} />Import JSON</button>
            <button onClick={advanceDay} style={{ display: "flex", alignItems: "center", gap: 7, background: "var(--accent-soft)", color: "var(--accent)", borderRadius: 11, padding: "10px 15px", fontSize: 13, fontWeight: 600 }}>
              <CalendarDays size={16} />Simulate next day
            </button>
            <button onClick={resetData} style={{ background: "none", color: "#ef4444", borderRadius: 11, padding: "10px 15px", fontSize: 13, fontWeight: 550 }}>
              Reset all data
            </button>
          </div>
          <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 14, lineHeight: 1.6 }}>
            Shortcuts: <strong>N</strong> new task · <strong>/</strong> search · <strong>D</strong> theme · <strong>M</strong> mute. All data lives in this browser via local storage.
          </div>
        </div>
      </div>
    </div>
  );
}
