import { IconButtonProps } from "@/types";

export function IconButton({ onClick, title, children, active, activeColor }: IconButtonProps) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        width: 30,
        height: 30,
        borderRadius: 7,
        border: "1px solid var(--border)",
        background: active ? activeColor || "#3b82f6" : "transparent",
        color: active ? "#fff" : "var(--text)",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 13,
        transition: "all 0.15s",
      }}
    >
      {children}
    </button>
  );
}
