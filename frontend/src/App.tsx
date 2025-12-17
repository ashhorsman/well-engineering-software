import { useEffect, useMemo, useState } from "react";
import "./App.css";

type Phase =
  | "Objective"
  | "BoD"
  | "Subsurface"
  | "Barriers"
  | "Casing"
  | "Cementing"
  | "ThermalPressure"
  | "Change"
  | "Monitoring"
  | "Abandonment";

type WellSummary = {
  well_id: string;
  name: string;
  phase: Phase;
  status: "DRAFT" | "LIVE" | "APPROVED";
};

const PHASES: Phase[] = [
  "Objective",
  "BoD",
  "Subsurface",
  "Barriers",
  "Casing",
  "Cementing",
  "ThermalPressure",
  "Change",
  "Monitoring",
  "Abandonment",
];

type TopTab = "Barriers" | "Assumptions" | "Changes";

export default function App() {
  const [wells, setWells] = useState<WellSummary[]>([]);
  const [activeWellId, setActiveWellId] = useState<string>("A-17");
  const [activePhase, setActivePhase] = useState<Phase>("Casing");
  const [activeTab, setActiveTab] = useState<TopTab>("Barriers");

  const activeWell = useMemo(
    () => wells.find((w) => w.well_id === activeWellId),
    [wells, activeWellId]
  );

  useEffect(() => {
    fetch("/api/wells")
      .then((r) => r.json())
      .then((data: WellSummary[]) => {
        setWells(data);
        const defaultWell = data.find((w) => w.well_id === activeWellId) ?? data[0];
        if (defaultWell) {
          setActiveWellId(defaultWell.well_id);
          setActivePhase(defaultWell.phase);
        }
      })
      .catch(() => {
        // keep UI usable even if API is down during setup
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keyboard-first navigation (optional but powerful)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Avoid interfering with typing
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          (target as any).isContentEditable);
      if (isTyping) return;

      if (e.altKey && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
        e.preventDefault();
        const idx = PHASES.indexOf(activePhase);
        const nextIdx = e.key === "ArrowLeft" ? idx - 1 : idx + 1;
        const bounded = Math.min(Math.max(nextIdx, 0), PHASES.length - 1);
        setActivePhase(PHASES[bounded]);
      }

      if (e.key.toLowerCase() === "b") setActiveTab("Barriers");
      if (e.key.toLowerCase() === "a") setActiveTab("Assumptions");
      if (e.key.toLowerCase() === "c") setActiveTab("Changes");
      if (e.key === "/") {
        e.preventDefault();
        const el = document.getElementById("global-search") as HTMLInputElement | null;
        el?.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activePhase]);

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-left">
          <div className="badge">
            WELL: <strong>{activeWell?.name ?? activeWellId}</strong>
          </div>
          <div className="badge">
            PHASE: <strong>{activePhase}</strong>
          </div>
          <div className={`badge status ${activeWell?.status ?? "DRAFT"}`}>
            STATUS: <strong>{activeWell?.status ?? "DRAFT"}</strong>
          </div>
        </div>

        <div className="topbar-right">
          <input
            id="global-search"
            className="search"
            placeholder="Search ( / ) — assumptions, barriers, decisions…"
          />
          <select
            className="well-select"
            value={activeWellId}
            onChange={(e) => {
              const id = e.target.value;
              setActiveWellId(id);
              const w = wells.find((x) => x.well_id === id);
              if (w) setActivePhase(w.phase);
            }}
          >
            {wells.map((w) => (
              <option key={w.well_id} value={w.well_id}>
                {w.name} ({w.status})
              </option>
            ))}
            {wells.length === 0 && <option value={activeWellId}>{activeWellId}</option>}
          </select>
        </div>
      </header>

      <nav className="tabbar">
        <button
          className={activeTab === "Barriers" ? "tab active" : "tab"}
          onClick={() => setActiveTab("Barriers")}
          title="Hotkey: B"
        >
          🔒 Barriers
        </button>
        <button
          className={activeTab === "Assumptions" ? "tab active" : "tab"}
          onClick={() => setActiveTab("Assumptions")}
          title="Hotkey: A"
        >
          ⚠ Assumptions
        </button>
        <button
          className={activeTab === "Changes" ? "tab active" : "tab"}
          onClick={() => setActiveTab("Changes")}
          title="Hotkey: C"
        >
          🔁 Changes
        </button>
      </nav>

      <main className="main">
        <aside className="lifecycle">
          <div className="panel-title">Lifecycle (1 click)</div>
          <div className="phase-list">
            {PHASES.map((p) => (
              <button
                key={p}
                className={p === activePhase ? "phase active" : "phase"}
                onClick={() => setActivePhase(p)}
              >
                {p}
              </button>
            ))}
          </div>

          <div className="hint">
            <div><strong>Hotkeys</strong></div>
            <div>Alt+← / Alt+→: phase</div>
            <div>B/A/C: panels</div>
            <div>/ : search</div>
          </div>
        </aside>

        <section className="canvas">
          <div className="canvas-header">
            <div className="panel-title">Work Canvas</div>
            <div className="subtle">
              No modals by default. Inline edits. Deliberate gating for risk-critical actions.
            </div>
          </div>

          <div className="canvas-body">
            <div className="card">
              <div className="card-title">{activeTab}</div>
              <div className="card-body">
                {activeTab === "Barriers" && (
                  <>
                    <p className="muted">
                      Barrier schematic + status summary will live here (overlay later).
                    </p>
                    <div className="inline-row">
                      <label>Status</label>
                      <select>
                        <option>GREEN — Verified</option>
                        <option>AMBER — Needs verification</option>
                        <option>RED — Not a barrier</option>
                      </select>
                    </div>
                  </>
                )}

                {activeTab === "Assumptions" && (
                  <>
                    <p className="muted">
                      Assumptions must be explicit and traceable (no hidden defaults).
                    </p>
                    <div className="inline-row">
                      <label>Example assumption</label>
                      <input placeholder="e.g., Cement TOC achieved as planned" />
                    </div>
                  </>
                )}

                {activeTab === "Changes" && (
                  <>
                    <p className="muted">
                      Inline diff + impact summary will live here (fast, but not silent).
                    </p>
                    <div className="card note">
                      <div className="card-title">Impact summary (stub)</div>
                      <div className="card-body">
                        Change tracking not wired yet.
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
