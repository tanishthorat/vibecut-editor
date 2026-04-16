"use client";

import React from "react";
import {
  Badge,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Button,
  Card,
  CardBody,
} from "@heroui/react";
import { FiBell, FiX, FiCreditCard } from "react-icons/fi";
import { useRouter } from "next/navigation";
import { Coins, ShieldAlertIcon, TriangleAlertIcon } from "lucide-react";
import { Video, Download, AlertCircle, CheckCircle } from "lucide-react";

import { dismissLowCreditsNotification } from "@/store/slices/creditsSlice";
import { useAppSelector, useAppDispatch } from "@/store";
import { NOTIFICATION_CONFIG } from "@/config/notifications";

interface NotificationItem {
  id: string;
  type:
    | "low-credits"
    | "info"
    | "warning"
    | "error"
    | "render-complete"
    | "render-failed";
  title: string;
  message: string;
  credits?: number;
  timestamp?: number;
  renderData?: {
    projectName: string;
    videoUrl?: string;
    taskId: string;
  };
  actions?: {
    label: string;
    action: string;
    color?: "primary" | "warning" | "danger" | "default";
    icon?: React.ReactNode;
  }[];
}

interface NotificationDropdownProps {
  currentCredits?: number;
  className?: string;
}

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  currentCredits,
  className = "",
}) => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { notifications, lastKnownCredits } = useAppSelector(
    (state) => state.credits,
  );

  // Add render state to notifications
  const renderState = useAppSelector((state) => state.render);

  // Local state to track dismissed render notifications
  const [dismissedRenderNotifications, setDismissedRenderNotifications] =
    React.useState<Set<string>>(new Set());

  const effectiveCredits = currentCredits ?? lastKnownCredits;

  const notificationItems: NotificationItem[] = React.useMemo(() => {
    const items: NotificationItem[] = [];

    // Existing credit notifications
    if (notifications.lowCredits.isVisible) {
      items.push({
        id: "low-credits",
        type: "low-credits",
        title: "Low Credits Warning",
        message: `You have ${effectiveCredits} credits remaining`,
        credits: effectiveCredits,
        actions: [
          {
            label: "Buy Credits",
            action: "buy-credits",
            color: "warning",
            icon: <Coins size={14} />,
          },
          {
            label: "Upgrade Plan",
            action: "upgrade",
            color: "primary",
            icon: <FiCreditCard size={14} />,
          },
        ],
      });
    }

    // Add render notifications from history (filter out dismissed ones)
    renderState.renderHistory
      .slice(0, 5) // Show last 5 renders
      .filter((render) => !dismissedRenderNotifications.has(render.taskId)) // Filter out dismissed notifications
      .forEach((render) => {
        if (render.status === "completed") {
          items.push({
            id: `render-${render.taskId}`,
            type: "render-complete",
            title: "Video Render Complete",
            message: `Your video has been successfully rendered.`,
            timestamp: render.timestamp,
            renderData: {
              projectName: render.projectId,
              videoUrl: render.url,
              taskId: render.taskId,
            },
            actions: render.url
              ? [
                  {
                    label: "Download",
                    action: "download-video",
                    color: "primary",
                    icon: <Download size={14} />,
                  },
                ]
              : [],
          });
        } else if (render.status === "failed") {
          items.push({
            id: `render-${render.taskId}`,
            type: "render-failed",
            title: "Render Failed",
            message: `Failed to render "${render.projectId}"`,
            timestamp: render.timestamp,
            renderData: {
              projectName: render.projectId,
              taskId: render.taskId,
            },
          });
        }
      });

    // Sort by timestamp (newest first)
    return items.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  }, [
    notifications.lowCredits.isVisible,
    effectiveCredits,
    renderState.renderHistory,
    dismissedRenderNotifications, // Add this dependency
  ]);

  const handleNotificationAction = (
    action: string,
    notificationId?: string,
  ) => {
    switch (action) {
      case "dismiss":
        if (notificationId === "low-credits") {
          dispatch(dismissLowCreditsNotification());
        } else if (notificationId?.startsWith("render-")) {
          // Extract taskId from notification ID and add to dismissed set
          const taskId = notificationId.replace("render-", "");

          setDismissedRenderNotifications(
            (prev) => new Set([...Array.from(prev), taskId]),
          );
        }
        break;
      case "upgrade":
        router.push("/pricing");
        dispatch(dismissLowCreditsNotification());
        break;
      case "buy-credits":
        router.push("/profile?tab=credits");
        dispatch(dismissLowCreditsNotification());
        break;
      case "download-video":
        const notification = notificationItems.find(
          (n) => n.id === notificationId,
        );

        if (notification?.renderData?.videoUrl) {
          const a = document.createElement("a");

          a.href = notification.renderData.videoUrl;
          a.download = `${notification.renderData.projectName}.mp4`;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        }
        break;
      default:
        break;
    }
  };

  const hasNotifications = notificationItems.length > 0;

  return (
    <Dropdown className={className} placement="bottom-end">
      <DropdownTrigger>
        <Button
          isIconOnly
          className="relative p-1 text-gray-400 hover:text-white transition-colors"
          variant="light"
        >
          <Badge
            color="danger"
            content=""
            isInvisible={!hasNotifications}
            placement="top-right"
            shape="circle"
            size="sm"
          >
            <FiBell size={20} />
          </Badge>
        </Button>
      </DropdownTrigger>

      <DropdownMenu
        aria-label="Notifications"
        className="w-80 max-w-[90vw]"
        closeOnSelect={false}
      >
        <DropdownItem key="header" isReadOnly className="h-auto p-0">
          <div className="px-2 py-3 border-b border-divider">
            <h4 className="text-small font-semibold text-foreground">
              Notifications
            </h4>
            {hasNotifications && (
              <p className="text-tiny text-default-500 mt-1">
                {notificationItems.length} notification
                {notificationItems.length !== 1 ? "s" : ""}
              </p>
            )}
          </div>
        </DropdownItem>

        {hasNotifications ? (
          <>
            {notificationItems.map((notification) => (
              <DropdownItem
                key={notification.id}
                isReadOnly
                className="h-auto p-0"
              >
                <NotificationCard
                  credits={effectiveCredits}
                  notification={notification}
                  onAction={(action) =>
                    handleNotificationAction(action, notification.id)
                  }
                />
              </DropdownItem>
            ))}
          </>
        ) : (
          <DropdownItem key="empty" isReadOnly className="h-auto p-0">
            <div className="px-4 py-6 text-center">
              <FiBell className="mx-auto h-8 w-8 text-default-300 mb-2" />
              <p className="text-small text-default-500">No notifications</p>
            </div>
          </DropdownItem>
        )}
      </DropdownMenu>
    </Dropdown>
  );
};

// Individual notification card component
const NotificationCard: React.FC<{
  notification: NotificationItem;
  credits: number;
  onAction: (action: string, notificationId?: string) => void;
}> = ({ notification, onAction, credits }) => {
  const getNotificationIcon = () => {
    switch (notification.type) {
      case "low-credits":
        return <TriangleAlertIcon className="w-5 h-5 text-yellow-500" />;
      case "render-complete":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "render-failed":
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case "error":
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case "info":
        return <ShieldAlertIcon className="w-5 h-5 text-blue-500" />;
      default:
        return <Video className="w-5 h-5 text-gray-500" />;
    }
  };

  const formatTimeAgo = (timestamp?: number) => {
    if (!timestamp) return "";
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;

    return "Just now";
  };

  return (
    <Card className="w-full shadow-none border-none bg-transparent">
      <CardBody className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-3 flex-1">
            <div className="flex-1 min-w-0">
              <h5 className="text-small font-semibold text-foreground mb-1 flex items-center gap-2">
                {getNotificationIcon()}
                <span>{notification.title}</span>
                {notification.timestamp && (
                  <span className="text-xs text-default-400 font-normal">
                    {formatTimeAgo(notification.timestamp)}
                  </span>
                )}
              </h5>
              <p className="text-tiny text-default-600 leading-relaxed">
                {notification.message}
              </p>

              {/* Action Buttons */}
              {notification.actions && notification.actions.length > 0 && (
                <div className="flex gap-2 mt-3">
                  {notification.actions.map((action, index) => (
                    <Button
                      key={index}
                      className="text-xs"
                      color={action.color}
                      size="sm"
                      startContent={action.icon}
                      variant="flat"
                      onPress={() => onAction(action.action, notification.id)}
                    >
                      {action.label}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Dismiss Button - only for non-critical notifications */}
          {!(
            notification.type === "low-credits" &&
            credits < NOTIFICATION_CONFIG.CREDIT_THRESHOLDS.CRITICAL_CREDITS
          ) && (
            <Button
              isIconOnly
              className="text-default-400 hover:text-default-600 min-w-6 w-6 h-6 absolute top-2 right-2"
              size="sm"
              variant="light"
              onPress={() => onAction("dismiss", notification.id)}
            >
              <FiX size={14} />
            </Button>
          )}
        </div>
      </CardBody>
    </Card>
  );
};

export default NotificationDropdown;
