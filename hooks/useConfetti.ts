"use client";

import { useState, useEffect, useCallback } from "react";
import confetti from "canvas-confetti";

import { useAuth } from "./useAuth";

interface ConfettiState {
  isActive: boolean;
  message: string;
  messageColor: string;
  duration: number;
}

interface UseConfettiReturn {
  confettiState: ConfettiState;
  triggerConfetti: (
    message?: string,
    messageColor?: string,
    duration?: number,
  ) => void;
  stopConfetti: () => void;
  hasShownWelcome: boolean;
}

export function useConfetti(): UseConfettiReturn {
  const [confettiState, setConfettiState] = useState<ConfettiState>({
    isActive: false,
    message: "Welcome!",
    messageColor: "#89ff14",
    duration: 3000,
  });

  const { user } = useAuth();
  const [hasShownWelcome, setHasShownWelcome] = useState(false);

  const launchConfetti = useCallback(() => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 1 },
      colors: [
        "#00F0FF",
        "#FF6B6B",
        "#4ECDC4",
        "#45B7D1",
        "#96CEB4",
        "#FFEAA7",
        "#DDA0DD",
        "#98D8C8",
        "#F7DC6F",
        "#BB8FCE",
      ],
      shapes: ["circle", "square"],
      gravity: 0.8,
      drift: 0.1,
      ticks: 300,
    });

    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 1 },
        colors: ["#00F0FF", "#FF6B6B", "#4ECDC4"],
      });
    }, 100);

    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 1 },
        colors: ["#00F0FF", "#FF6B6B", "#4ECDC4"],
      });
    }, 200);
  }, []);

  const showConfettiMessage = useCallback(
    (message: string, messageColor: string) => {
      const messageElement = document.createElement("div");

      messageElement.innerHTML = `
      <div style="
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(0, 0, 0, 0.9);
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 12px;
        padding: 16px 24px;
        color: ${messageColor};
        font-size: 24px;
        font-weight: 600;
        text-align: center;
        z-index: 10000;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        animation: slideInDown 0.5s ease-out;
      ">
        ${message}
      </div>
      <style>
        @keyframes slideInDown {
          from {
            opacity: 0;
            transform: translate(-50%, -50%) translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translate(-50%, -50%) translateY(0);
          }
        }
      </style>
    `;

      document.body.appendChild(messageElement);

      setTimeout(() => {
        if (messageElement.parentNode) {
          messageElement.style.animation = "slideOutUp 0.5s ease-in forwards";
          setTimeout(() => {
            if (messageElement.parentNode) {
              document.body.removeChild(messageElement);
            }
          }, 500);
        }
      }, 3000);

      const style = document.createElement("style");

      style.textContent = `
      @keyframes slideOutUp {
        from {
          opacity: 1;
          transform: translate(-50%, -50%) translateY(0);
        }
        to {
          opacity: 0;
          transform: translate(-50%, -50%) translateY(-20px);
        }
      }
    `;
      document.head.appendChild(style);
    },
    [],
  );

  const triggerConfetti = useCallback(
    (
      message: string = "Welcome!",
      messageColor: string = "#89ff14",
      duration: number = 3000,
    ) => {
      launchConfetti();

      showConfettiMessage(message, messageColor);

      setConfettiState({
        isActive: true,
        message,
        messageColor,
        duration,
      });

      // Mark that welcome has been shown after the duration
      setTimeout(() => {
        setHasShownWelcome(true);
      }, duration);
    },
    [launchConfetti, showConfettiMessage],
  );

  const stopConfetti = useCallback(() => {
    setConfettiState((prev) => ({
      ...prev,
      isActive: false,
    }));
  }, []);

  useEffect(() => {
    if (!user) return;

    const isNewUser = localStorage.getItem(`new_user_${user.uid}`);
    const hasSeenWelcome = localStorage.getItem(`welcome_seen_${user.uid}`);

    if (isNewUser && !hasSeenWelcome) {
      triggerConfetti("250 credits added to your account! 🎉", "#89ff14", 5000);

      localStorage.setItem(`welcome_seen_${user.uid}`, "true");
      localStorage.removeItem(`new_user_${user.uid}`);
    } else {
      setHasShownWelcome(true);
    }
  }, [user, triggerConfetti]);

  return {
    confettiState,
    triggerConfetti,
    stopConfetti,
    hasShownWelcome,
  };
}

export function useMarkNewUser() {
  const { user } = useAuth();

  const markAsNewUser = useCallback(() => {
    if (user?.uid) {
      localStorage.setItem(`new_user_${user.uid}`, "true");
    }
  }, [user?.uid]);

  return { markAsNewUser };
}
