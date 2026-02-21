import { CSSProperties, ReactNode } from "react";

export function NavBtn({ onClick, title, children, style: s }: { onClick: () => void; title: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        padding: "5px 8px",
        borderRadius: 6,
        border: "1px solid var(--border)",
        background: "transparent",
        color: "var(--text)",
        cursor: "pointer",
        fontSize: 12,
        fontWeight: 600,
        transition: "background 0.12s",
        WebkitTapHighlightColor: "transparent",
        ...s,
      }}
    >
      {children}
    </button>
  );
}
