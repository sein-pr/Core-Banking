import type { MouseEventHandler } from "react";

export type ButtonProps = {
  label: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
};

export function Button({ label, onClick }: ButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        backgroundColor: "#DCEBFF",
        color: "#1F2937",
        border: "1px solid #BFD9FF",
        borderRadius: "8px",
        padding: "0.6rem 1rem",
        cursor: "pointer",
        fontWeight: 600,
      }}
    >
      {label}
    </button>
  );
}
