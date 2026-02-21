import { CAT_COLORS, CATEGORIES } from "@/constants/data";
import { useApp } from "@/lib/utils";
import { FilterChipProps, FilterProps } from "@/types";

export function CategoryFilters({ active, onFilter }: FilterProps) {
  const { isMobile } = useApp();
  return (
    <div style={{ display: "flex", gap: 4, overflowX: "auto", WebkitOverflowScrolling: "touch", paddingBottom: 4, msOverflowStyle: "none", scrollbarWidth: "none" }}>
      <FilterChip label="All" isActive={!active} onClick={() => onFilter(null)} color="#3b82f6" />
      {CATEGORIES.map((cat) => (
        <FilterChip key={cat.key} label={isMobile ? cat.key : cat.label} isActive={active === cat.key} onClick={() => onFilter(active === cat.key ? null : cat.key)} color={CAT_COLORS[cat.key].accent} dotColor={CAT_COLORS[cat.key].dot} />
      ))}
    </div>
  );
}

const FilterChip: React.FC<FilterChipProps> = ({ label, isActive, onClick, color, dotColor }) => (
  <button
    onClick={onClick}
    style={{
      padding: "4px 9px",
      borderRadius: 20,
      fontSize: 10.5,
      fontWeight: 650,
      whiteSpace: "nowrap",
      border: `1px solid ${isActive ? color : "var(--border)"}`,
      background: isActive ? `${color}15` : "transparent",
      color: isActive ? color : "var(--text-muted)",
      cursor: "pointer",
      transition: "all 0.15s",
      display: "flex",
      alignItems: "center",
      gap: 4,
      flexShrink: 0,
    }}
  >
    {dotColor && <span style={{ width: 5, height: 5, borderRadius: "50%", background: dotColor, opacity: 0.7, flexShrink: 0 }} />}
    {label}
  </button>
);
