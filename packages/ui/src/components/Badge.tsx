import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { tokens } from "../tokens";

export type BadgeTone = "neutral" | "accent" | "success" | "danger";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  children: ReactNode;
}

const toneStyles: Record<BadgeTone, CSSProperties> = {
  neutral: {
    color: tokens.color.secondary,
    backgroundColor: tokens.color.surfaceSubtle,
    borderColor: tokens.color.border,
  },
  accent: {
    color: tokens.color.foreground,
    backgroundColor: tokens.color.surfaceSubtle,
    borderColor: tokens.color.borderStrong,
  },
  success: {
    color: tokens.color.success,
    backgroundColor: tokens.color.successSurface,
    borderColor: tokens.color.successBorder,
  },
  danger: {
    color: tokens.color.danger,
    backgroundColor: tokens.color.dangerSurface,
    borderColor: tokens.color.dangerBorder,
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
        fontFamily: tokens.font.sans,
        fontSize: "0.75rem",
        fontWeight: 500,
        letterSpacing: "0.02em",
        lineHeight: 1.4,
        whiteSpace: "nowrap",
        ...toneStyles[tone],
        ...style,
      }}
      {...rest}
    >
      {children}
    </span>
  );
}
