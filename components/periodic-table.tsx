"use client";

import { CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppContext, useIsMobile } from "../lib/utils";
import { AppState, CategoryKey, Element, ViewMode } from "../types";
import { ELEMENTS } from "../constants/data";
import { CategoryFilters } from "./category-filters";
import { DetailPanel, TabOverview } from "./detail-panel";
import CompareBar from "./compare-bar";
import { PeriodicGrid } from "./periodic-grid";
import { ListView } from "./list-view";
import { Navbar } from "./nav-bar";

export default function PeriodicTableApp() {
  const isMobile = useIsMobile();

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== "undefined") return window.matchMedia("(prefers-color-scheme: dark)").matches;
    return true;
  });
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryKey | null>(null);
  const [selectedElement, setSelectedElement] = useState<Element | null>(null);
  const [comparedElements, setComparedElements] = useState<Element[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [showDotGrid, setShowDotGrid] = useState(true);
  const searchRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: globalThis.KeyboardEvent) => {
      if (e.key === "/" && (document.activeElement as HTMLElement)?.tagName !== "INPUT") {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape") {
        if (selectedElement) setSelectedElement(null);
        else if (search) setSearch("");
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [selectedElement, search]);

  const filtered = useMemo(() => {
    let result = ELEMENTS;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((el) => el.name.toLowerCase().includes(q) || el.symbol.toLowerCase().includes(q) || String(el.number).includes(q));
    }
    if (categoryFilter) result = result.filter((el) => el.categoryKey === categoryFilter);
    return result;
  }, [search, categoryFilter]);

  const filteredSet = useMemo(() => new Set(filtered.map((el) => el.number)), [filtered]);

  const toggleCompare = useCallback((el: Element) => {
    setComparedElements((prev) => {
      if (prev.find((e) => e.number === el.number)) return prev.filter((e) => e.number !== el.number);
      if (prev.length >= 3) return prev;
      return [...prev, el];
    });
  }, []);

  const clearCompare = useCallback(() => setComparedElements([]), []);

  const randomElement = useCallback(() => {
    setSelectedElement(ELEMENTS[Math.floor(Math.random() * ELEMENTS.length)]);
  }, []);

  const themeVars: CSSProperties = darkMode
    ? ({
        "--bg": "#0a0a0c",
        "--panel-bg": "#141418",
        "--card-bg": "#1a1a20",
        "--border": "rgba(255,255,255,0.08)",
        "--text": "#f0f0f3",
        "--text-muted": "rgba(240,240,243,0.45)",
        "--tab-active": "rgba(255,255,255,0.08)",
        "--search-bg": "rgba(255,255,255,0.05)",
        "--dot-color": "rgba(255,255,255,0.08)",
      } as CSSProperties)
    : ({
        "--bg": "#f8f8fa",
        "--panel-bg": "#ffffff",
        "--card-bg": "#f2f2f5",
        "--border": "rgba(0,0,0,0.08)",
        "--text": "#111114",
        "--text-muted": "rgba(17,17,20,0.45)",
        "--tab-active": "rgba(0,0,0,0.06)",
        "--search-bg": "rgba(0,0,0,0.04)",
        "--dot-color": "rgba(0,0,0,0.1)",
      } as CSSProperties);

  const ctx: AppState = {
    darkMode,
    setDarkMode,
    isMobile,
    selectedElement,
    setSelectedElement,
    comparedElements,
    toggleCompare,
    clearCompare,
  };

  return (
    <AppContext.Provider value={ctx}>
      <div
        style={{
          ...themeVars,
          background: "var(--bg)",
          color: "var(--text)",
          minHeight: "100vh",
          fontFamily: "'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, sans-serif",
          position: "relative",
        }}
      >
        {/* Dot grid bg */}
        {showDotGrid && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 0,
              pointerEvents: "none",
              backgroundImage: "radial-gradient(circle, var(--dot-color) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />
        )}

        <Navbar search={search} onSearch={setSearch} viewMode={viewMode} onToggleView={() => setViewMode((v) => (v === "grid" ? "list" : "grid"))} onToggleDots={() => setShowDotGrid((v) => !v)} onRandom={randomElement} searchRef={searchRef} />

        {/* Filters */}
        <div style={{ maxWidth: 1400, margin: "10px auto 0", padding: "0 16px", position: "relative", zIndex: 1 }}>
          <CategoryFilters active={categoryFilter} onFilter={setCategoryFilter} />
        </div>

        {/* Main */}
        <main style={{ maxWidth: 1400, margin: "12px auto 0", padding: "0 16px 120px", position: "relative", zIndex: 1 }}>{viewMode === "grid" ? <PeriodicGrid filteredSet={filteredSet} /> : <ListView filtered={filtered} />}</main>

        <DetailPanel />
        <CompareBar />

        <style>{`
          @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
          @keyframes slideIn { from { transform: translateX(100%) } to { transform: translateX(0) } }
          @keyframes slideUp { from { transform: translateY(100%) } to { transform: translateY(0) } }
          * { box-sizing: border-box; }
          body { margin: 0; }
          ::-webkit-scrollbar { width: 6px; height: 6px; }
          ::-webkit-scrollbar-track { background: transparent; }
          ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 3px; }
        `}</style>
      </div>
    </AppContext.Provider>
  );
}
