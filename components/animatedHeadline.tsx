"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import styles from "./AnimatedHeadline.module.css";

interface AnimatedHeadlineProps {
  text?: string;
  children?: React.ReactNode;
  loop?: boolean;
  delayBetweenLoops?: number;
  className?: string;
  as?: React.ElementType;
}

const AnimatedHeadline: React.FC<AnimatedHeadlineProps> = ({
  text,
  children,
  loop = true,
  delayBetweenLoops = 2000,
  className = "",
  as: Tag = "h1",
}) => {
  const [visible, setVisible] = useState(true);
  const content = useMemo(
    () => text || (typeof children === "string" ? children : ""),
    [text, children],
  );
  const letters = useMemo(() => content.split(""), [content]);

  useEffect(() => {
    if (!loop) return;
    const timeout = setTimeout(() => {
      setVisible(false);
      setTimeout(() => setVisible(true), 100);
    }, delayBetweenLoops);

    return () => clearTimeout(timeout);
  }, [visible, loop, delayBetweenLoops]);

  return (
    <Tag className={`${styles.container} ${className}`}>
      <AnimatePresence mode="wait">
        {visible && (
          <motion.span
            animate={{ opacity: 1 }}
            className={styles.headline}
            exit={{ opacity: 0 }}
            initial={{ opacity: 1 }}
          >
            <span className={styles.textWrapper}>
              {letters.map((letter, index) => (
                <motion.span
                  key={index}
                  animate={{
                    y: 0,
                    x: 0,
                    rotateZ: 0,
                    opacity: 1,
                  }}
                  className={`${styles.letter} ${letter === " " ? styles.space : ""}`}
                  initial={{
                    y: letter === " " ? 0 : "1.1em",
                    x: letter === " " ? 0 : "0.55em",
                    rotateZ: letter === " " ? 0 : 180,
                    opacity: letter === " " ? 1 : 0,
                  }}
                  transition={{
                    delay: index * 0.05,
                    duration: 0.6,
                    ease: "easeOut",
                  }}
                >
                  {letter === " " ? "\u00A0" : letter}
                </motion.span>
              ))}
            </span>
          </motion.span>
        )}
      </AnimatePresence>
    </Tag>
  );
};

export default AnimatedHeadline;
