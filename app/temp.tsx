"use client";

import { motion } from "framer-motion";
import { usePathname } from "next/navigation";

export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <motion.div
      key={pathname} // Trigger animation on every route change
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -40 }}
      initial={{ opacity: 0, y: 40 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
    >
      {children}
    </motion.div>
  );
}
