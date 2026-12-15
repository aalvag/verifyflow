import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";
import { tokens } from "../tokens";

export type ButtonVariant = "primary" | "secondary" | "danger";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  isLoading?: boolean;
  children: ReactNode;
}

const variantStyles: Record<ButtonVariant, CSSProperties> = {
  primary: {
    backgroundColor: tokens.color.accent,
    color: tokens.color.background,
    border: `1px solid ${tokens.color.accent}`,
  },
  secondary: {
    backgroundColor: tokens.color.background,
    color: tokens.color.foreground,
    border: `1px solid ${tokens.color.muted}`,
  },
  danger: {
    backgroundColor: tokens.color.danger,
    color: tokens.color.background,
    border: `1px solid ${tokens.color.danger}`,
  },
};

export function Button({
  variant = "primary",
  type = "button",
  isLoading = false,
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
        padding: `${tokens.space.sm} ${tokens.space.md}`,
        borderRadius: tokens.radius.md,
        fontSize: "0.9375rem",
        fontWeight: 600,
        lineHeight: 1.4,
        cursor: isDisabled ? "not-allowed" : "pointer",
        opacity: isDisabled ? 0.65 : 1,
        ...variantStyles[variant],
        ...style,
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
