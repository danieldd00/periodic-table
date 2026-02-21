import { CAT_COLORS } from "@/constants/data";
import { useApp } from "@/lib/utils";
import { TileProps } from "@/types";
import { KeyboardEvent, memo, useState } from "react";

export const ElementTile = memo<TileProps>(function ElementTile({ el, compact, dimmed, isCompared }) {
  const { setSelectedElement } = useApp();
  const [hovered, setHovered] = useState(false);
  const colors = CAT_COLORS[el.categoryKey] || CAT_COLORS.U;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`${el.name}, element ${el.number}`}
      onClick={() => setSelectedElement(el)}
      onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
        if (e.key === "Enter") setSelectedElement(el);
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="element-tile"
      style={{
        position: "relative",
        background: hovered ? colors.bg.replace("0.08", "0.18") : colors.bg,
        border: `1px solid ${hovered ? colors.accent : colors.border}`,
        borderRadius: compact ? 6 : 8,
        padding: compact ? "2px" : "5px 4px",
        cursor: "pointer",
        transition: "all 0.2s cubic-bezier(0.4,0,0.2,1)",
        transform: hovered ? "translateY(-2px) scale(1.05)" : "none",
        boxShadow: hovered ? `0 6px 24px ${colors.accent}25, 0 0 0 1px ${colors.accent}40` : "0 1px 3px rgba(0,0,0,0.04)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: compact ? 40 : 58,
        opacity: dimmed ? 0.15 : 1,
        outline: isCompared ? `2px solid ${colors.accent}` : "none",
        outlineOffset: 1,
        WebkitTapHighlightColor: "transparent",
      }}
    >
      <span style={{ position: "absolute", top: 1, left: 3, fontSize: compact ? 7 : 8, opacity: 0.45, fontWeight: 600, lineHeight: 1 }}>{el.number}</span>
      <span style={{ fontSize: compact ? 13 : 17, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1 }}>{el.symbol}</span>
      {!compact && <span style={{ fontSize: 7.5, opacity: 0.55, marginTop: 1.5, lineHeight: 1, textAlign: "center", maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{el.name}</span>}
      <span style={{ position: "absolute", bottom: 1.5, right: 2.5, width: 3.5, height: 3.5, borderRadius: "50%", background: colors.dot, opacity: 0.45 }} />
      {isCompared && (
        <span style={{ position: "absolute", top: 1, right: 2, width: 7, height: 7, borderRadius: "50%", background: colors.accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontSize: 5, color: "#fff", fontWeight: 800 }}>✓</span>
        </span>
      )}
    </div>
  );
});
