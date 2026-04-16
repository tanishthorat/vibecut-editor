export const NOTIFICATION_CONFIG = {
  CREDIT_THRESHOLDS: {
    LOW_CREDITS: 100,
    CRITICAL_CREDITS: 60,
  },
} as const;

export type NotificationConfig = typeof NOTIFICATION_CONFIG;
