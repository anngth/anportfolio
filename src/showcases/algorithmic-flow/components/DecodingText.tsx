import { useEffect, useState, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { usePrefersReducedMotion } from "../../shared/motion";

interface DecodingTextProps {
  text: string;
  className?: string;
  delay?: number;
  speed?: number;
}

const DECODE_CHARS = "01<>/{}[]=+-*&^%$#@!~";

export function DecodingText({ 
  text, 
  className = "", 
  delay = 0,
  speed = 50 
}: DecodingTextProps) {
  const [displayText, setDisplayText] = useState("");
  const [isDecoded, setIsDecoded] = useState(false);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!isInView) return;

    if (reducedMotion) {
      setDisplayText(text);
      setIsDecoded(true);
      return;
    }

    const chars = text.split("");
    let currentIndex = 0;
    let iterations = 0;
    const maxIterations = 3;

    const timeout = setTimeout(() => {
      const interval = setInterval(() => {
        if (currentIndex >= chars.length) {
          clearInterval(interval);
          setDisplayText(text);
          setIsDecoded(true);
          return;
        }

        setDisplayText(() => {
          let result = "";
          for (let i = 0; i < chars.length; i++) {
            if (i < currentIndex) {
              result += chars[i];
            } else if (i === currentIndex) {
              if (iterations < maxIterations) {
                result += DECODE_CHARS[Math.floor(Math.random() * DECODE_CHARS.length)];
              } else {
                result += chars[i];
                currentIndex++;
                iterations = 0;
              }
            } else {
              result += DECODE_CHARS[Math.floor(Math.random() * DECODE_CHARS.length)];
            }
          }
          return result;
        });

        iterations++;
      }, speed);

      return () => clearInterval(interval);
    }, delay);

    return () => clearTimeout(timeout);
  }, [isInView, text, delay, speed, reducedMotion]);

  return (
    <motion.span
      ref={ref}
      className={`font-mono ${className} ${isDecoded ? "glow-primary" : ""}`}
      initial={{ opacity: 0 }}
      animate={isInView ? { opacity: 1 } : { opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {displayText || (reducedMotion ? text : "") || text.split("").map(() => DECODE_CHARS[Math.floor(Math.random() * DECODE_CHARS.length)]).join("")}
    </motion.span>
  );
}
