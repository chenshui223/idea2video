import React from "react";

interface StatusPillProps {
  label: string;
  tone?: "neutral" | "active" | "success" | "danger";
}

export function StatusPill({ label, tone = "neutral" }: StatusPillProps) {
  return (
    <span className={`status-pill status-pill--${tone}`} role="status">
      {label}
    </span>
  );
}
