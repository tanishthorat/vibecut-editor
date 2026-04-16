export const colors = {
  primary: {
    100: "#e7ffcf",
    200: "#cfff9f",
    300: "#b6ff6e",
    400: "#9eff3e",
    500: "#89ff14",
    600: "#74ea00",
    700: "#60c000",
    800: "#4b9600",
    900: "#366d00",
    DEFAULT: "#89ff14",
  },
  secondary: {
    100: "#ffffff",
    200: "#e7e7e7",
    300: "#cfcfcf",
    400: "#b6b6b6",
    500: "#9e9e9e",
    600: "#868686",
    700: "#6e6e6e",
    800: "#555555",
    900: "#3d3d3dX",
    DEFAULT: "#9e9e9e",
  },
  neutral: {
    100: "#ffffff",
    200: "#e8e8e8",
    300: "#d2d2d2",
    400: "#bbbbbb",
    500: "#a4a4a4",
    600: "#8e8e8e",
    700: "#777777",
    800: "#606060",
    900: "#4a4a4a",
    1000: "#333333",
    DEFAULT: "#a4a4a4",
  },
  red: {
    100: "#fb3748",
    200: "#d00416",
    DEFAULT: "#fb3748",
  },
  yellow: {
    100: "#ffdb43",
    200: "#dfb400",
    DEFAULT: "#ffdb43",
  },
  green: {
    100: "#84ebb4",
    200: "#1fc16b",
    DEFAULT: "#84ebb4",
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
