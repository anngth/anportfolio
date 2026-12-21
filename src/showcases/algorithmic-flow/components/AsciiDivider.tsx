import { motion, useInView } from "framer-motion";
import { useRef } from "react";

interface AsciiDividerProps {
  className?: string;
}

export function AsciiDivider({ className = "" }: AsciiDividerProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  const chars = "═".repeat(50);

  return (
    <motion.div
      ref={ref}
      className={`text-center text-muted-foreground overflow-hidden ${className}`}
      initial={{ opacity: 0, scaleX: 0 }}
      animate={isInView ? { opacity: 1, scaleX: 1 } : { opacity: 0, scaleX: 0 }}
      transition={{ duration: 0.8 }}
    >
      <span className="text-xs font-mono tracking-widest">
        ╔{chars}╗
      </span>
    </motion.div>
  );
}
