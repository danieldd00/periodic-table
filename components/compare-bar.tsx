import { CAT_COLORS } from "@/constants/data";
import { useApp } from "@/lib/utils";
import { Element } from "@/types";

export default function CompareBar() {
  const { comparedElements, toggleCompare, clearCompare, selectedElement, isMobile } = useApp();
  if (comparedElements.length === 0 || selectedElement) return null;

  const fields: [string, (el: Element) => string][] = [
    ["Mass", (el) => (el.mass ? `${el.mass} u` : "—")],
    ["Category", (el) => el.category],
    ["Phase", (el) => el.phase],
    ["Block", (el) => el.block.toUpperCase()],
    ["Density", (el) => (el.density ? `${el.density} g/cm³` : "—")],
    ["Melting Pt.", (el) => (el.meltingPoint != null ? `${el.meltingPoint}°C` : "—")],
    ["Boiling Pt.", (el) => (el.boilingPoint != null ? `${el.boilingPoint}°C` : "—")],
    ["Electroneg.", (el) => el.electronegativity?.toString() || "—"],
    ["Protons", (el) => String(el.protons)],
    ["Neutrons", (el) => String(el.neutrons)],
    ["Config", (el) => el.electronConfig],
  ];

  return (
    <div
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 90,
        background: "var(--panel-bg)",
        borderTop: "1px solid var(--border)",
        backdropFilter: "blur(20px)",
        maxHeight: "50vh",
        overflowY: "auto",
        animation: "slideUp 0.3s cubic-bezier(0.4,0,0.2,1)",
      }}
    >
      <div style={{ padding: "10px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--border)" }}>
        <span style={{ fontSize: 12, fontWeight: 700, opacity: 0.6 }}>Comparing {comparedElements.length} elements</span>
        <button onClick={clearCompare} style={{ padding: "3px 9px", borderRadius: 5, border: "1px solid var(--border)", background: "transparent", color: "var(--text)", cursor: "pointer", fontSize: 10.5, fontWeight: 600 }}>
          Clear
        </button>
      </div>
      <div style={{ padding: "10px 16px", overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: isMobile ? 11 : 12 }}>
          <thead>
            <tr>
              <th style={{ textAlign: "left", padding: "5px 8px", fontSize: 10, opacity: 0.4, fontWeight: 700 }}>Property</th>
              {comparedElements.map((el) => (
                <th key={el.symbol} style={{ textAlign: "center", padding: "5px 6px" }}>
                  <span style={{ fontWeight: 700, fontSize: 13, color: CAT_COLORS[el.categoryKey].accent }}>{el.symbol}</span>
                  <button
                    onClick={() => toggleCompare(el)}
                    style={{ marginLeft: 4, width: 14, height: 14, borderRadius: 3, border: "1px solid var(--border)", background: "transparent", cursor: "pointer", fontSize: 8, color: "var(--text-muted)", verticalAlign: "middle" }}
                  >
                    ✕
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {fields.map(([label, fn]) => (
              <tr key={label}>
                <td style={{ padding: "5px 8px", fontWeight: 600, opacity: 0.55, whiteSpace: "nowrap", fontSize: isMobile ? 10.5 : 12 }}>{label}</td>
                {comparedElements.map((el) => (
                  <td key={el.symbol} style={{ padding: "5px 6px", textAlign: "center", fontFamily: label === "Config" ? "monospace" : "inherit", fontSize: label === "Config" ? 10 : undefined }}>
                    {fn(el)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
