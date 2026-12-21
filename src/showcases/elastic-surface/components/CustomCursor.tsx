import { useRef, useEffect } from 'react';
import { lerp } from '../lib/physics';

interface CustomCursorProps {
  mouseX: number;
  mouseY: number;
  speed: number;
}

export function CustomCursor({ mouseX, mouseY, speed }: CustomCursorProps) {
  const cursorRef = useRef<HTMLDivElement>(null);
  const positionRef = useRef({ x: mouseX, y: mouseY });
  const animationRef = useRef<number>(0);
  
  useEffect(() => {
    const animate = () => {
      positionRef.current.x = lerp(positionRef.current.x, mouseX, 0.15);
      positionRef.current.y = lerp(positionRef.current.y, mouseY, 0.15);
      
      if (cursorRef.current) {
        // Scale based on speed
        const scale = 1 + Math.min(speed * 0.02, 0.8);
        const stretch = 1 + Math.min(speed * 0.015, 0.5);
        
        cursorRef.current.style.left = `${positionRef.current.x}px`;
        cursorRef.current.style.top = `${positionRef.current.y}px`;
        cursorRef.current.style.transform = `translate(-50%, -50%) scale(${scale}, ${scale / stretch})`;
      }
      
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => cancelAnimationFrame(animationRef.current);
  }, [mouseX, mouseY, speed]);
  
  return (
    <div
      ref={cursorRef}
      className="fixed w-3 h-3 rounded-full bg-foreground pointer-events-none mix-blend-difference"
      style={{
        zIndex: 9999,
        transition: 'width 0.1s, height 0.1s',
      }}
    />
  );
}
