import { AppState, Element } from "@/types";
import { createContext, useContext, useEffect, useState } from "react";

export const getGridPos = (el: Element): { gridRow: number; gridCol: number } => {
  const { number, group, period } = el;

  if (number >= 58 && number <= 71) return { gridRow: 9, gridCol: number - 58 + 4 };
  if (number >= 90 && number <= 103) return { gridRow: 10, gridCol: number - 90 + 4 };
  if (number === 57) return { gridRow: 6, gridCol: 3 };
  if (number === 89) return { gridRow: 7, gridCol: 3 };

  return { gridRow: period, gridCol: group ?? 1 };
};

export const useIsMobile = (): boolean => {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);
  return isMobile;
};

export const AppContext = createContext<AppState>({} as AppState);
export const useApp = () => useContext(AppContext);
