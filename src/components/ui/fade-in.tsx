"use client";

import { motion, useReducedMotion } from "motion/react";

import { animation } from "@/config/animation";

/** Gentle fade (and small rise) on first render. Respects reduced motion. */
export function FadeIn({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : animation.intensity.pageEnterRise }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduce ? animation.reducedMotion.fadeDuration : animation.durations.pageEnter,
        ease: animation.easing.settle,
        delay: reduce ? 0 : delay,
      }}
    >
      {children}
    </motion.div>
  );
}
