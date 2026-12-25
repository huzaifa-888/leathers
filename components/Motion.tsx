"use client";
import { motion } from "framer-motion";

// Subtle scroll reveal. Respects the visitor's "reduce motion" setting (see Providers).
export function Reveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.25, delay: Math.min(delay, 0.1) }}
    >
      {children}
    </motion.div>
  );
}
