export type CategoryKey = "AM" | "AEM" | "TM" | "PTM" | "M" | "RNM" | "NG" | "L" | "A" | "U";
export type PhaseKey = "S" | "L" | "G" | "U";
export type ViewMode = "grid" | "list";
export type DetailTab = "overview" | "structure" | "3d" | "history";

export interface Element {
  number: number;
  symbol: string;
  name: string;
  mass: number;
  group: number | null;
  period: number;
  category: string;
  categoryKey: CategoryKey;
  block: string;
  phase: string;
  electronConfig: string;
  density: number | null;
  meltingPoint: number | null;
  boilingPoint: number | null;
  electronegativity: number | null;
  yearDiscovered: number | null;
  discoverer: string;
  shells: number[];
  protons: number;
  electrons: number;
  neutrons: number;
}

export interface CategoryColor {
  bg: string;
  border: string;
  accent: string;
  dot: string;
}

export interface EnrichedData {
  uses?: string[];
  funFacts?: string[];
  safety?: string;
}

export interface GridCell extends Element {
  gridRow: number;
  gridCol: number;
}

export interface CategoryInfo {
  key: CategoryKey;
  label: string;
}

export type RawElement = [number, string, string, number, number | null, number, CategoryKey, string, PhaseKey, string, number | null, number | null, number | null, number | null, number | null, string, number[]];

export interface AppState {
  darkMode: boolean;
  setDarkMode: (v: boolean) => void;
  isMobile: boolean;
  selectedElement: Element | null;
  setSelectedElement: (el: Element | null) => void;
  comparedElements: Element[];
  toggleCompare: (el: Element) => void;
  clearCompare: () => void;
}

export interface AtomViewerProps {
  element: Element;
  simplified: boolean;
}

export interface TileProps {
  el: Element;
  compact?: boolean;
  dimmed?: boolean;
  isCompared?: boolean;
}

export interface FilterProps {
  active: CategoryKey | null;
  onFilter: (key: CategoryKey | null) => void;
}

export interface NavProps {
  search: string;
  onSearch: (v: string) => void;
  viewMode: ViewMode;
  onToggleView: () => void;
  onToggleDots: () => void;
  onRandom: () => void;
  searchRef: React.RefObject<HTMLInputElement | null>;
}

export interface IconButtonProps {
  onClick: () => void;
  title: string;
  children: ReactNode;
  active?: boolean;
  activeColor?: string;
}

export interface FilterChipProps {
  label: string;
  isActive: boolean;
  onClick: () => void;
  color: string;
  dotColor?: string;
}
