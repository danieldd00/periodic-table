import { CAT_COLORS } from "@/constants/data";
import { useApp } from "@/lib/utils";
import { Element } from "@/types";
import { KeyboardEvent, memo } from "react";

export const ListView = memo<{ filtered: Element[] }>(function ListView({ filtered }) {
  const { setSelectedElement, isMobile } = useApp();
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {!isMobile && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "50px 44px 1fr 90px 110px 80px",
            padding: "7px 12px",
            fontSize: 9.5,
            fontWeight: 750,
            opacity: 0.35,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            borderBottom: "1px solid var(--border)",
          }}
        >
          <span>#</span>
          <span>Sym</span>
          <span>Name</span>
          <span>Mass</span>
          <span>Category</span>
          <span>Phase</span>
        </div>
      )}
      {filtered.map((el) => {
        const colors = CAT_COLORS[el.categoryKey] || CAT_COLORS.U;
        return (
          <div
            key={el.number}
            role="button"
            tabIndex={0}
            onClick={() => setSelectedElement(el)}
            onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
              if (e.key === "Enter") setSelectedElement(el);
            }}
            style={{
              display: "grid",
              gridTemplateColumns: isMobile ? "40px 40px 1fr 60px" : "50px 44px 1fr 90px 110px 80px",
              padding: isMobile ? "10px 10px" : "9px 12px",
              fontSize: isMobile ? 12.5 : 13,
              borderBottom: "1px solid var(--border)",
              cursor: "pointer",
              transition: "background 0.12s",
              WebkitTapHighlightColor: "transparent",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = "var(--card-bg)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "transparent";
            }}
          >
            <span style={{ opacity: 0.35, fontWeight: 500 }}>{el.number}</span>
            <span style={{ fontWeight: 750, color: colors.accent }}>{el.symbol}</span>
            <span style={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{el.name}</span>
            {isMobile ? (
              <span style={{ fontSize: 10, opacity: 0.45, textAlign: "right" }}>{el.mass} u</span>
            ) : (
              <>
                <span style={{ opacity: 0.55 }}>{el.mass} u</span>
                <span>
                  <span style={{ padding: "2px 7px", borderRadius: 10, background: colors.bg, color: colors.accent, fontSize: 10, fontWeight: 600 }}>{el.categoryKey}</span>
                </span>
                <span style={{ opacity: 0.55 }}>{el.phase}</span>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
});
