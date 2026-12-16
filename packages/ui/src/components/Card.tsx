import type { HTMLAttributes, ReactNode } from "react";
import { tokens } from "../tokens";

export interface CardProps extends HTMLAttributes<HTMLElement> {
  title?: string;
  action?: ReactNode;
  noPadding?: boolean;
  children: ReactNode;
}

export function Card({
  title,
  action,
  noPadding = false,
  style,
  children,
  ...rest
}: CardProps) {
  return (
    <section
      style={{
        backgroundColor: tokens.color.surface,
        color: tokens.color.foreground,
        border: `1px solid ${tokens.color.border}`,
        borderRadius: tokens.radius.lg,
        padding: noPadding ? 0 : tokens.space.lg,
        boxShadow: "none",
        ...style,
      }}
      {...rest}
    >
      {title || action ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: tokens.space.md,
            padding: noPadding ? `${tokens.space.md} ${tokens.space.lg}` : 0,
            marginBottom: noPadding ? 0 : tokens.space.md,
            borderBottom: noPadding ? `1px solid ${tokens.color.border}` : undefined,
          }}
        >
          {title ? (
            <h2
              style={{
                margin: 0,
                fontSize: "0.9375rem",
                fontWeight: 600,
                letterSpacing: "-0.01em",
                color: tokens.color.foreground,
              }}
            >
              {title}
            </h2>
          ) : null}
          {action ?? null}
        </div>
      ) : null}
      {children}
    </section>
  );
}
