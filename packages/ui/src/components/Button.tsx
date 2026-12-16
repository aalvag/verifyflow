import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";
import { tokens } from "../tokens";

export type ButtonVariant = "primary" | "secondary" | "danger";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  isLoading?: boolean;
  fullWidth?: boolean;
  children: ReactNode;
}

const variantStyles: Record<ButtonVariant, CSSProperties> = {
  primary: {
    backgroundColor: tokens.color.accent,
    color: tokens.color.accentForeground,
    border: `1px solid ${tokens.color.accent}`,
  },
  secondary: {
    backgroundColor: tokens.color.surface,
    color: tokens.color.foreground,
    border: `1px solid ${tokens.color.border}`,
  },
  danger: {
    backgroundColor: tokens.color.danger,
    color: tokens.color.accentForeground,
    border: `1px solid ${tokens.color.danger}`,
  },
};

export function Button({
  variant = "primary",
  type = "button",
  isLoading = false,
  fullWidth = false,
  disabled,
  style,
  children,
  ...rest
}: ButtonProps) {
  const isDisabled = Boolean(disabled || isLoading);

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: tokens.space.xs,
        width: fullWidth ? "100%" : undefined,
        padding: "10px 16px",
        borderRadius: tokens.radius.md,
        fontFamily: tokens.font.sans,
        fontSize: "0.875rem",
        fontWeight: 500,
        lineHeight: 1.4,
        boxShadow: "none",
        cursor: isDisabled ? "not-allowed" : "pointer",
        opacity: isDisabled ? 0.65 : 1,
        transition: "background-color 120ms ease, border-color 120ms ease",
        ...variantStyles[variant],
        ...style,
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
