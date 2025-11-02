export const colors = {
  background: "#0f1014",
  surface: "rgba(24, 26, 36, 0.85)",
  accent: "#d4af37",
  textPrimary: "#f5f5f5",
  textSecondary: "#b0b3c1",
  border: "rgba(255, 255, 255, 0.08)",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
};

export const typography = {
  heading: {
    fontSize: 24,
    fontWeight: "600" as const,
    color: colors.textPrimary,
  },
  body: {
    fontSize: 16,
    color: colors.textSecondary,
  },
};
