"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

interface MotionWrapperProps {
  children: ReactNode;
  className?: string;
  animation?: "fadeIn" | "slideUp" | "slideLeft";
}

const animations = {
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: 0.3 }
  },
  slideUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5 }
  },
  slideLeft: {
    initial: { opacity: 0, x: -20 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: 0.3 }
  }
};

export default function MotionWrapper({ children, className, animation = "fadeIn" }: MotionWrapperProps) {
  if (typeof window === 'undefined') {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      {...animations[animation]}
    >
      {children}
    </motion.div>
  );
}