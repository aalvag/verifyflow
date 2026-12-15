export const tokens = {
  color: {
    background: "#ffffff",
    foreground: "#111827",
    muted: "#6b7280",
    accent: "#2563eb",
    danger: "#dc2626",
    success: "#15803d",
  },
  radius: {
    sm: "4px",
    md: "8px",
    lg: "12px",
  },
  space: {
    xs: "4px",
    sm: "8px",
    md: "16px",
    lg: "24px",
    xl: "32px",
  },
} as const;

export type Tokens = typeof tokens;
