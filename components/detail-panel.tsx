import { CAT_COLORS, ENRICHED } from "@/constants/data";
import { DetailTab, Element } from "@/types";
import { ReactNode, useState } from "react";
import { AtomViewer3D } from "./atom-viewer-3d";
import { IconButton } from "./icon-btn";
import { useApp } from "@/lib/utils";

export function TabOverview({ element }: { element: Element }) {
  const colors = CAT_COLORS[element.categoryKey] || CAT_COLORS.U;
  const enriched = ENRICHED[element.symbol];
  const stats: [string, string][] = [
    ["Mass", element.mass ? `${element.mass} u` : "—"],
    ["Phase", element.phase],
    ["Block", element.block.toUpperCase()],
    ["Group", element.group?.toString() || "—"],
    ["Period", String(element.period)],
    ["Density", element.density ? `${element.density} g/cm³` : "—"],
    ["Melting Pt.", element.meltingPoint != null ? `${element.meltingPoint}°C` : "—"],
    ["Boiling Pt.", element.boilingPoint != null ? `${element.boilingPoint}°C` : "—"],
    ["Electroneg.", element.electronegativity?.toString() || "—"],
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
        {stats.map(([label, val]) => (
          <div key={label} style={{ padding: "10px 11px", background: "var(--card-bg)", borderRadius: 8, border: "1px solid var(--border)" }}>
            <div style={{ fontSize: 9.5, opacity: 0.4, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</div>
            <div style={{ fontSize: 13.5, fontWeight: 650, marginTop: 3 }}>{val}</div>
          </div>
        ))}
      </div>
      {enriched?.uses && (
        <Section title="Key Uses">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
            {enriched.uses.map((u) => (
              <span key={u} style={{ padding: "4px 10px", borderRadius: 20, fontSize: 11.5, fontWeight: 550, background: colors.bg, border: `1px solid ${colors.border}`, color: colors.accent }}>
                {u}
              </span>
            ))}
          </div>
        </Section>
      )}
      {enriched?.funFacts && (
        <Section title="Fun Facts">
          {enriched.funFacts.map((f, i) => (
            <div key={i} style={{ padding: "10px 13px", background: "var(--card-bg)", borderRadius: 8, border: "1px solid var(--border)", fontSize: 12.5, lineHeight: 1.55, marginBottom: 5 }}>
              <span style={{ marginRight: 6, opacity: 0.35 }}>💡</span>
              {f}
            </div>
          ))}
        </Section>
      )}
      {enriched?.safety && (
        <div style={{ padding: "11px 14px", background: "rgba(239,68,68,0.06)", borderRadius: 8, border: "1px solid rgba(239,68,68,0.15)", fontSize: 12.5, lineHeight: 1.5 }}>
          <span style={{ fontWeight: 750, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.06em", opacity: 0.65 }}>⚠ Safety</span>
          <p style={{ margin: "5px 0 0" }}>{enriched.safety}</p>
        </div>
      )}
      <a href={`https://en.wikipedia.org/wiki/${element.name}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, opacity: 0.5, color: colors.accent, textDecoration: "none" }}>
        Read more on Wikipedia →
      </a>
    </div>
  );
}

export const TabStructure = ({ element }: { element: Element }) => {
  const colors = CAT_COLORS[element.categoryKey] || CAT_COLORS.U;
  const particles: [string, number, string][] = [
    ["Protons", element.protons, "#ef4444"],
    ["Neutrons", element.neutrons, "#3b82f6"],
    ["Electrons", element.electrons, "#22c55e"],
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <Section title="Subatomic Particles">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
          {particles.map(([label, val, col]) => (
            <div key={label} style={{ padding: "14px 10px", background: "var(--card-bg)", borderRadius: 10, border: "1px solid var(--border)", textAlign: "center" }}>
              <div style={{ fontSize: 26, fontWeight: 800, color: col }}>{val}</div>
              <div style={{ fontSize: 10.5, opacity: 0.5, fontWeight: 600, marginTop: 3 }}>{label}</div>
            </div>
          ))}
        </div>
        <p style={{ fontSize: 10.5, opacity: 0.35, marginTop: 6, fontStyle: "italic" }}>
          Neutrons: mass number ({Math.round(element.mass)}) − atomic number ({element.protons})
        </p>
      </Section>
      <Section title="Electron Configuration">
        <div
          style={{
            padding: "13px 15px",
            background: "var(--card-bg)",
            borderRadius: 10,
            border: "1px solid var(--border)",
            fontFamily: "ui-monospace, 'Cascadia Code', 'Fira Code', monospace",
            fontSize: 14.5,
            fontWeight: 600,
            letterSpacing: "0.02em",
            overflowX: "auto",
          }}
        >
          {element.electronConfig}
        </div>
      </Section>
      <Section title="Electron Shells">
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {element.shells.map((s, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
              <div style={{ width: 36 + i * 6, height: 36 + i * 6, borderRadius: "50%", border: `2px solid ${colors.accent}40`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: colors.accent }}>
                {s}
              </div>
              <span style={{ fontSize: 8.5, opacity: 0.35 }}>n={i + 1}</span>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
};

export const Tab3D = ({ element }: { element: Element }) => {
  const [simplified, setSimplified] = useState(element.number > 36);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ width: "100%", height: 300, borderRadius: 12, background: "radial-gradient(ellipse at center, rgba(30,30,60,0.3) 0%, rgba(0,0,0,0.6) 100%)", border: "1px solid var(--border)", overflow: "hidden" }}>
        <AtomViewer3D element={element} simplified={simplified} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 10.5, opacity: 0.35 }}>Drag to rotate · Scroll to zoom</span>
        <button onClick={() => setSimplified(!simplified)} style={{ padding: "5px 11px", borderRadius: 6, fontSize: 10.5, fontWeight: 600, border: "1px solid var(--border)", background: "var(--card-bg)", color: "var(--text)", cursor: "pointer" }}>
          {simplified ? "Stylized View" : "Simplified View"}
        </button>
      </div>
      <p style={{ fontSize: 10.5, opacity: 0.3, fontStyle: "italic", margin: 0 }}>Stylized Bohr model for educational purposes. Real electrons occupy quantum orbitals.</p>
    </div>
  );
};

export const TabHistory = ({ element }: { element: Element }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
    <Section title="Discovery">
      <div style={{ padding: "14px 15px", background: "var(--card-bg)", borderRadius: 10, border: "1px solid var(--border)" }}>
        <div style={{ fontSize: 15, fontWeight: 700 }}>{element.discoverer || "Unknown"}</div>
        <div style={{ fontSize: 12.5, opacity: 0.5, marginTop: 4 }}>{element.yearDiscovered ? `Discovered in ${element.yearDiscovered}` : "Known since antiquity"}</div>
      </div>
    </Section>
    <Section title="About">
      <div style={{ padding: "14px 15px", background: "var(--card-bg)", borderRadius: 10, border: "1px solid var(--border)", fontSize: 13, lineHeight: 1.65 }}>
        {element.name} is a {element.category.toLowerCase()} in the {element.block}-block of the periodic table. It has an atomic mass of {element.mass} u and {element.shells.length} electron shell{element.shells.length !== 1 ? "s" : ""}.
        {element.phase !== "Unknown" ? ` At standard conditions, it is a ${element.phase.toLowerCase()}.` : ""}
        {element.electronegativity ? ` Its Pauling electronegativity is ${element.electronegativity}.` : ""}
      </div>
    </Section>
  </div>
);

export const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <div>
    <h3 style={{ fontSize: 11.5, fontWeight: 750, opacity: 0.5, textTransform: "uppercase", letterSpacing: "0.06em", margin: "0 0 8px" }}>{title}</h3>
    {children}
  </div>
);

export const DetailPanel = () => {
  const { selectedElement: element, setSelectedElement, comparedElements, toggleCompare, isMobile } = useApp();
  const [tab, setTab] = useState<DetailTab>("overview");
  if (!element) return null;

  const colors = CAT_COLORS[element.categoryKey] || CAT_COLORS.U;
  const isCompared = comparedElements.some((c) => c.number === element.number);
  const tabs: { key: DetailTab; label: string }[] = [
    { key: "overview", label: "Overview" },
    { key: "structure", label: "Structure" },
    { key: "3d", label: "3D Model" },
    { key: "history", label: "History" },
  ];

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex", alignItems: "stretch", justifyContent: isMobile ? "stretch" : "flex-end" }}>
      <div onClick={() => setSelectedElement(null)} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.45)", backdropFilter: "blur(10px)", animation: "fadeIn 0.2s ease" }} />
      <div
        style={{
          position: "relative",
          width: isMobile ? "100%" : "min(520px, 100vw)",
          background: "var(--panel-bg)",
          borderLeft: isMobile ? "none" : "1px solid var(--border)",
          overflowY: "auto",
          animation: isMobile ? "slideUp 0.3s cubic-bezier(0.4,0,0.2,1)" : "slideIn 0.3s cubic-bezier(0.4,0,0.2,1)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div style={{ padding: isMobile ? "16px 16px 12px" : "20px 24px 16px", borderBottom: "1px solid var(--border)", position: "sticky", top: 0, background: "var(--panel-bg)", zIndex: 2 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
              <div
                style={{
                  width: isMobile ? 48 : 56,
                  height: isMobile ? 48 : 56,
                  borderRadius: 12,
                  flexShrink: 0,
                  background: colors.bg,
                  border: `1.5px solid ${colors.accent}40`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: isMobile ? 22 : 26,
                  fontWeight: 800,
                  color: colors.accent,
                }}
              >
                {element.symbol}
              </div>
              <div style={{ minWidth: 0 }}>
                <h2 style={{ margin: 0, fontSize: isMobile ? 18 : 22, fontWeight: 700, letterSpacing: "-0.03em" }}>{element.name}</h2>
                <p style={{ margin: "2px 0 0", fontSize: isMobile ? 11 : 13, opacity: 0.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  Element {element.number} · {element.category} · {element.block}-block
                </p>
              </div>
            </div>
            <div style={{ display: "flex", gap: 5, flexShrink: 0 }}>
              <IconButton onClick={() => toggleCompare(element)} title={isCompared ? "Remove from compare" : "Add to compare"} active={isCompared} activeColor={colors.accent}>
                ⇔
              </IconButton>
              <IconButton onClick={() => setSelectedElement(null)} title="Close">
                ✕
              </IconButton>
            </div>
          </div>
          <div style={{ display: "flex", gap: 2, marginTop: 14 }}>
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                style={{
                  flex: 1,
                  padding: "7px 0",
                  fontSize: 11.5,
                  fontWeight: 650,
                  border: "none",
                  borderRadius: 6,
                  background: tab === t.key ? "var(--tab-active)" : "transparent",
                  color: tab === t.key ? "var(--text)" : "var(--text-muted)",
                  cursor: "pointer",
                  transition: "all 0.15s",
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        {/* Body */}
        <div style={{ padding: isMobile ? "16px" : "20px 24px", flex: 1 }}>
          {tab === "overview" && <TabOverview element={element} />}
          {tab === "structure" && <TabStructure element={element} />}
          {tab === "3d" && <Tab3D element={element} />}
          {tab === "history" && <TabHistory element={element} />}
        </div>
      </div>
    </div>
  );
};
