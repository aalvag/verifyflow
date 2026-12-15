import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { tokens } from "../tokens";

export type BadgeTone = "neutral" | "accent" | "success" | "danger";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  children: ReactNode;
}

const toneStyles: Record<BadgeTone, CSSProperties> = {
  neutral: {
    color: tokens.color.foreground,
    borderColor: tokens.color.muted,
  },
  accent: {
    color: tokens.color.accent,
    borderColor: tokens.color.accent,
  },
  success: {
    color: tokens.color.success,
    borderColor: tokens.color.success,
  },
  danger: {
    color: tokens.color.danger,
    borderColor: tokens.color.danger,
  },
};

export function Badge({ tone = "neutral", style, children, ...rest }: BadgeProps) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: `2px ${tokens.space.sm}`,
        borderRadius: tokens.radius.sm,
        border: "1px solid",
        fontSize: "0.75rem",
        fontWeight: 600,
        lineHeight: 1.4,
        ...toneStyles[tone],
        ...style,
      }}
      {...rest}
    >
      {children}
    </span>
  );
}
