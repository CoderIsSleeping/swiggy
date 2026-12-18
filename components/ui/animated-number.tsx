"use client";

import { useEffect } from "react";
import { motion, useSpring, useTransform } from "motion/react";

type AnimatedNumberProps = {
  value: number;
  format?: (value: number) => string;
  className?: string;
};

/** Counts smoothly from the old value to the new one. */
export const AnimatedNumber = ({
  value,
  format = (n) => Math.round(n).toLocaleString("en-IN"),
  className,
}: AnimatedNumberProps) => {
  const spring = useSpring(value, { stiffness: 120, damping: 20 });
  const display = useTransform(spring, (current) => format(current));

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  return <motion.span className={className}>{display}</motion.span>;
};
