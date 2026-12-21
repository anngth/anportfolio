import { motion, useInView } from "framer-motion";
import { useRef } from "react";

interface SkillBarProps {
  name: string;
  level: number;
  index: number;
}

export function SkillBar({ name, level, index }: SkillBarProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  const filledBlocks = Math.round((level / 100) * 20);
  const emptyBlocks = 20 - filledBlocks;

  return (
    <motion.div
      ref={ref}
      className="font-mono text-sm"
      initial={{ opacity: 0, x: -20 }}
      animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      <div className="flex items-center justify-between mb-1">
        <span className="text-foreground">{name}</span>
        <span className="text-muted-foreground text-xs">{level}%</span>
      </div>
      <div className="flex items-center gap-0.5">
        <span className="text-muted-foreground">[</span>
        {Array.from({ length: 20 }).map((_, i) => (
          <motion.span
            key={i}
            className={i < filledBlocks ? "text-primary" : "text-muted"}
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.05, delay: index * 0.1 + i * 0.03 }}
          >
            {i < filledBlocks ? "█" : "░"}
          </motion.span>
        ))}
        <span className="text-muted-foreground">]</span>
      </div>
    </motion.div>
  );
}
