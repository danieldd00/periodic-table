import { getGridPos, useApp } from "@/lib/utils";
import { GridCell } from "@/types";
import { memo, useMemo } from "react";
import { ElementTile } from "./element-tile";
import { ELEMENTS } from "@/constants/data";

export const PeriodicGrid = memo<{ filteredSet: Set<number> }>(function PeriodicGrid({ filteredSet }) {
  const { comparedElements, isMobile } = useApp();
  const gridCells = useMemo<GridCell[]>(() => ELEMENTS.map((el) => ({ ...el, ...getGridPos(el) })), []);

  return (
    <div style={{ WebkitOverflowScrolling: "touch", paddingBottom: 8 }} className="overflow-x-auto md:overflow-x-visible">
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(18, ${isMobile ? "38px" : "minmax(0, 1fr)"})`,
          gridTemplateRows: "repeat(10, auto)",
          gap: isMobile ? 2 : 3,
          minWidth: isMobile ? 700 : undefined,
        }}
      >
        {gridCells.map((el) => (
          <div key={el.number} style={{ gridRow: el.gridRow, gridColumn: el.gridCol }}>
            <ElementTile el={el} compact={isMobile} dimmed={!filteredSet.has(el.number)} isCompared={comparedElements.some((c) => c.number === el.number)} />
          </div>
        ))}
        <div style={{ gridRow: 9, gridColumn: "1 / 4", display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 6, fontSize: isMobile ? 8 : 10, opacity: 0.3, fontWeight: 600 }}>Lanthanides</div>
        <div style={{ gridRow: 10, gridColumn: "1 / 4", display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 6, fontSize: isMobile ? 8 : 10, opacity: 0.3, fontWeight: 600 }}>Actinides</div>
      </div>
    </div>
  );
});
