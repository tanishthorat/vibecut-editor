import { motion, MotionProps } from "framer-motion";
import { ElementType } from "react";

interface HeadingAnimatedProps extends MotionProps {
  children: string;
  as?: ElementType;
  className?: string;
}

export default function HeadingAnimated({
  children,
  as: Component = motion.h3,
  className = "mb-3 font-bold sm:text-5xl lg:text-2xl text-center text-primary-100",
  initial = { opacity: 0, y: 20 },
  whileInView = { y: 0, opacity: 1, transition: { duration: 0.5 } },
  viewport = { once: true },
  ...rest
}: HeadingAnimatedProps) {
  return (
    <Component
      className={className}
      initial={initial}
      viewport={viewport}
      whileInView={whileInView}
      {...rest}
    >
      {children}
    </Component>
  );
}
