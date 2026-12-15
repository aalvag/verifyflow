import type { HTMLAttributes, ReactNode } from "react";
import { tokens } from "../tokens";

export interface CardProps extends HTMLAttributes<HTMLElement> {
  title?: string;
  children: ReactNode;
}

export function Card({ title, style, children, ...rest }: CardProps) {
  return (
    <section
      style={{
        backgroundColor: tokens.color.background,
        color: tokens.color.foreground,
        border: `1px solid ${tokens.color.muted}`,
        borderRadius: tokens.radius.lg,
        padding: tokens.space.lg,
        ...style,
      }}
      {...rest}
    >
      {title ? (
        <h2
          style={{
            marginTop: 0,
            marginBottom: tokens.space.md,
            fontSize: "1.125rem",
            fontWeight: 600,
          }}
        >
          {title}
        </h2>
      ) : null}
      {children}
    </section>
  );
}
