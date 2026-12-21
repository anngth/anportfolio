import { useRef, useEffect } from 'react';

interface CursorGlowProps {
  mouseX: number;
  mouseY: number;
  speed: number;
}

export function CursorGlow({ mouseX, mouseY, speed }: CursorGlowProps) {
  const glowRef = useRef<HTMLDivElement>(null);
  const positionRef = useRef({ x: mouseX, y: mouseY });
  const animationRef = useRef<number>(0);
  
  useEffect(() => {
    const animate = () => {
      // Smooth follow with lag
      positionRef.current.x += (mouseX - positionRef.current.x) * 0.08;
      positionRef.current.y += (mouseY - positionRef.current.y) * 0.08;
      
      if (glowRef.current) {
        const size = 80 + Math.min(speed * 3, 60);
        const opacity = 0.04 + Math.min(speed * 0.003, 0.08);
        
        glowRef.current.style.left = `${positionRef.current.x}px`;
        glowRef.current.style.top = `${positionRef.current.y}px`;
        glowRef.current.style.width = `${size}px`;
        glowRef.current.style.height = `${size}px`;
        glowRef.current.style.opacity = `${opacity}`;
      }
      
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => cancelAnimationFrame(animationRef.current);
  }, [mouseX, mouseY, speed]);
  
  return (
    <div
      ref={glowRef}
      className="fixed pointer-events-none rounded-full bg-cursor-glow blur-3xl"
      style={{
        transform: 'translate(-50%, -50%)',
        zIndex: 1,
        transition: 'width 0.3s ease, height 0.3s ease',
      }}
    />
  );
}
