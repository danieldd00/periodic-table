import { useApp } from "@/lib/utils";
import { NavProps } from "@/types";
import { NavBtn } from "./nav-btn";

export function Navbar({ search, onSearch, viewMode, onToggleView, onToggleDots, onRandom, searchRef }: NavProps) {
  const { darkMode, setDarkMode, isMobile } = useApp();

  return (
    <nav
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        background: "var(--panel-bg)",
        borderBottom: "1px solid var(--border)",
        backdropFilter: "blur(20px)",
        padding: "0 16px",
      }}
    >
      <div
        style={{
          maxWidth: 1400,
          margin: "0 auto",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: isMobile ? 48 : 52,
          gap: isMobile ? 8 : 16,
        }}
      >
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          <div style={{ width: 26, height: 26, borderRadius: 6, background: "linear-gradient(135deg, #3b82f6, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 900, color: "#fff" }}>Pt</div>
          {!isMobile && <span style={{ fontSize: 14.5, fontWeight: 700, letterSpacing: "-0.03em" }}>Periodic Table</span>}
        </div>
        {/* Search */}
        <div style={{ flex: "1 1 300px", maxWidth: isMobile ? undefined : 380, position: "relative" }}>
          <input
            ref={searchRef}
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder={isMobile ? "Search..." : "Search elements... (press /)"}
            style={{
              width: "100%",
              padding: isMobile ? "6px 10px 6px 30px" : "7px 14px 7px 34px",
              borderRadius: 8,
              border: "1px solid var(--border)",
              background: "var(--search-bg)",
              color: "var(--text)",
              fontSize: 12.5,
              outline: "none",
              transition: "border-color 0.15s",
            }}
            onFocus={(e) => {
              e.target.style.borderColor = "#3b82f6";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "";
            }}
          />
          <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", fontSize: 13, opacity: 0.3 }}>⌕</span>
        </div>
        {/* Actions */}
        <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
          <NavBtn onClick={onRandom} title="Random element">
            🎲
          </NavBtn>
          <NavBtn onClick={onToggleView} title="Toggle view">
            {viewMode === "grid" ? "☰" : "⊞"}
          </NavBtn>
          <NavBtn onClick={() => setDarkMode(!darkMode)} title="Toggle theme">
            {darkMode ? "☀" : "☾"}
          </NavBtn>
        </div>
      </div>
    </nav>
  );
}
