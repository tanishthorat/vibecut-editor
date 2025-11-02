export const colors = {
  primary: {
    100: "#e6fffd",
    200: "#b3fff9",
    300: "#80fff6",
    400: "#00FFF2",
    500: "#00e6da",
    600: "#00bfb5",
    700: "#009991",
    800: "#00726c",
    900: "#004c48",
    DEFAULT: "#00FFF2",
  },
  secondary: {
    100: "#fde6f0",
    200: "#fbbdd9",
    300: "#fa8fc0",
    400: "#f72585",
    500: "#e31270",
    600: "#c70a5e",
    700: "#a6074e",
    800: "#85063f",
    900: "#5c042b",
    DEFAULT: "#f72585",
  },
  neutral: {
    100: "#ffffff",
    200: "#f2f2f2",
    300: "#e6e6e6",
    400: "#cccccc",
    500: "#b3b3b3",
    600: "#999999",
    700: "#808080",
    800: "#666666",
    900: "#4d4d4d",
    1000: "#333333",
    DEFAULT: "#b3b3b3",
  },
  accent: {
    100: "#f2d4ff",
    200: "#e6aaff",
    300: "#d97fff",
    400: "#cc55ff",
    500: "#bf2aff",
    600: "#b300ff",
    700: "#9500d4",
    800: "#7700a8",
    900: "#59007c",
    DEFAULT: "#b300ff",
  },
  red: {
    100: "#ff4d4d",
    200: "#ff0000",
    DEFAULT: "#ff4d4d",
  },
  yellow: {
    100: "#ffd633",
    200: "#ffcc00",
    DEFAULT: "#ffd633",
  },
  green: {
    100: "#66ffcc",
    200: "#00ff99",
    DEFAULT: "#66ffcc",
  },
} as const;

// Semantic color tokens
export const semantic = {
  background: {
    default: colors.neutral[1000],
    muted: colors.neutral[200],
  },
  foreground: {
    default: colors.neutral[900],
    muted: colors.neutral[700],
  },
  primary: {
    default: colors.primary.DEFAULT,
    foreground: colors.neutral[100],
  },
  secondary: {
    default: colors.secondary.DEFAULT,
    foreground: colors.neutral[900],
  },
  accent: {
    default: colors.accent.DEFAULT,
    foreground: colors.neutral[100],
  },
  success: {
    default: colors.green.DEFAULT,
    foreground: colors.neutral[100],
  },
  warning: {
    default: colors.yellow.DEFAULT,
    foreground: colors.neutral[900],
  },
  danger: {
    default: colors.red.DEFAULT,
    foreground: colors.neutral[100],
  },
} as const;
