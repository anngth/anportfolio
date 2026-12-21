import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";
import { DecodingText } from "./DecodingText";

interface ProjectCardProps {
  title: string;
  description: string;
  tech: string[];
  index: number;
}

export function ProjectCard({ title, description, tech, index }: ProjectCardProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      ref={ref}
      className="relative p-6 border border-border bg-background/50 backdrop-blur-sm group"
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
      transition={{ duration: 0.6, delay: index * 0.15 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Corner markers */}
      <span className="absolute -top-1 -left-1 text-muted-foreground text-xs">+</span>
      <span className="absolute -top-1 -right-1 text-muted-foreground text-xs">+</span>
      <span className="absolute -bottom-1 -left-1 text-muted-foreground text-xs">+</span>
      <span className="absolute -bottom-1 -right-1 text-muted-foreground text-xs">+</span>

      {/* Project number */}
      <div className="text-xs text-muted-foreground mb-4 font-mono">
        [{String(index + 1).padStart(2, "0")}]
      </div>

      {/* Title */}
      <h3 className={`text-xl mb-3 transition-all duration-300 ${isHovered ? "text-primary glow-primary" : "text-foreground"}`}>
        <DecodingText text={title} delay={index * 200} speed={40} />
      </h3>

      {/* Description */}
      <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
        {description}
      </p>

      {/* Tech stack */}
      <div className="flex flex-wrap gap-2">
        {tech.map((t, i) => (
          <span
            key={i}
            className={`text-xs px-2 py-1 border transition-all duration-300 ${
              isHovered
                ? "border-primary text-primary box-glow-primary"
                : "border-border text-muted-foreground"
            }`}
          >
            {t}
          </span>
        ))}
      </div>

      {/* Hover indicator */}
      <motion.div
        className="absolute left-0 top-0 w-1 bg-primary"
        initial={{ height: 0 }}
        animate={{ height: isHovered ? "100%" : 0 }}
        transition={{ duration: 0.3 }}
      />
    </motion.div>
  );
}
