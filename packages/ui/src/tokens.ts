export const tokens = {
  color: {
    canvas: "#FAFAFA",
    surface: "#FFFFFF",
    surfaceSubtle: "#F4F4F5",
    background: "#FFFFFF",
    foreground: "#0F172A",
    secondary: "#334155",
    muted: "#64748B",
    border: "#E5E7EB",
    borderStrong: "#CBD5E1",
    accent: "#0F172A",
    accentHover: "#1E293B",
    accentForeground: "#FFFFFF",
    success: "#15803D",
    successSurface: "#F0FDF4",
    successBorder: "#BBF7D0",
    danger: "#DC2626",
    dangerSurface: "#FEF2F2",
    dangerBorder: "#FECACA",
  },
  font: {
    sans: 'var(--font-inter), Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    mono: 'var(--font-mono), ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  },
  radius: {
    sm: "4px",
    md: "6px",
    lg: "8px",
  },
  space: {
    xs: "4px",
    sm: "8px",
    md: "16px",
    lg: "24px",
    xl: "32px",
    xxl: "48px",
  },
} as const;

export type Tokens = typeof tokens;
