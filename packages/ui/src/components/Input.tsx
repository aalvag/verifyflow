import { useId, type InputHTMLAttributes } from "react";
import { tokens } from "../tokens";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  monospace?: boolean;
}

export function Input({
  label,
  error,
  hint,
  monospace = false,
  id,
  type,
  style,
  ...rest
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;

  const describedBy = [hint ? hintId : null, error ? errorId : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <label
        htmlFor={inputId}
        style={{
          fontSize: "0.8125rem",
          fontWeight: 500,
          color: tokens.color.foreground,
        }}
      >
        {label}
      </label>
      <input
        id={inputId}
        type={type}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        style={{
          width: "100%",
          padding: "10px 12px",
          borderRadius: tokens.radius.md,
          border: `1px solid ${error ? tokens.color.danger : tokens.color.border}`,
          backgroundColor: rest.readOnly ? tokens.color.canvas : tokens.color.surface,
          color: tokens.color.foreground,
          fontFamily: monospace ? tokens.font.mono : tokens.font.sans,
          fontSize: monospace ? "0.875rem" : "0.9375rem",
          fontVariantNumeric: type === "number" ? "tabular-nums" : undefined,
          lineHeight: 1.4,
          boxShadow: "none",
          ...style,
        }}
        {...rest}
      />
      {hint ? (
        <span
          id={hintId}
          style={{
            fontSize: "0.8125rem",
            color: tokens.color.muted,
            fontVariantNumeric: "tabular-nums",
          }}
        >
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
