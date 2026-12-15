import { useId, type InputHTMLAttributes } from "react";
import { tokens } from "../tokens";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

export function Input({ label, error, hint, id, style, ...rest }: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;

  const describedBy = [hint ? hintId : null, error ? errorId : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: tokens.space.xs }}>
      <label
        htmlFor={inputId}
        style={{
          fontSize: "0.875rem",
          fontWeight: 600,
          color: tokens.color.foreground,
        }}
      >
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        style={{
          padding: `${tokens.space.sm} ${tokens.space.md}`,
          borderRadius: tokens.radius.md,
          border: `1px solid ${error ? tokens.color.danger : tokens.color.muted}`,
          backgroundColor: tokens.color.background,
          color: tokens.color.foreground,
          fontSize: "1rem",
          lineHeight: 1.4,
          ...style,
        }}
        {...rest}
      />
      {hint ? (
        <span id={hintId} style={{ fontSize: "0.8125rem", color: tokens.color.muted }}>
          {hint}
        </span>
      ) : null}
      {error ? (
        <span
          id={errorId}
          role="alert"
          style={{ fontSize: "0.8125rem", color: tokens.color.danger, fontWeight: 500 }}
        >
          {error}
        </span>
      ) : null}
    </div>
  );
}
