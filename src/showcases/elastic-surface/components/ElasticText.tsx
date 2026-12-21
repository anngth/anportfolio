import { useRef, useEffect, useState } from 'react';
import { Point, applySpringForce, applyMouseForce, applyClickImpulse, defaultSpring } from '../lib/physics';

interface ElasticTextProps {
  children: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  mouseX: number;
  mouseY: number;
  mouseVX: number;
  mouseVY: number;
  clickRipples: Array<{ x: number; y: number; startTime: number; id: number }>;
}

export function ElasticText({
  children,
  className = '',
  as: Component = 'span',
  mouseX,
  mouseY,
  mouseVX,
  mouseVY,
  clickRipples,
}: ElasticTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const charsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const physicsRef = useRef<Point[]>([]);
  const animationRef = useRef<number>(0);
  const processedRipplesRef = useRef<Set<number>>(new Set());
  const [isInitialized, setIsInitialized] = useState(false);
  
  const characters = children.split('');
  
  useEffect(() => {
    // Initialize physics for each character
    const timer = setTimeout(() => {
      physicsRef.current = charsRef.current.map((el) => {
        if (!el) return { x: 0, y: 0, vx: 0, vy: 0, originX: 0, originY: 0 };
        const rect = el.getBoundingClientRect();
        return {
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          originX: rect.left + rect.width / 2,
          originY: rect.top + rect.height / 2,
        };
      });
      setIsInitialized(true);
    }, 100);
    
    return () => clearTimeout(timer);
  }, [children]);
  
  useEffect(() => {
    if (!isInitialized) return;
    
    const animate = () => {
      const physics = physicsRef.current;
      
      // Apply click impulses
      clickRipples.forEach((ripple) => {
        if (!processedRipplesRef.current.has(ripple.id)) {
          physics.forEach((point) => {
            applyClickImpulse(point, ripple.x, ripple.y, 350, 12);
          });
          processedRipplesRef.current.add(ripple.id);
        }
      });
      
      // Clean up processed ripples
      const currentIds = new Set(clickRipples.map((r) => r.id));
      processedRipplesRef.current.forEach((id) => {
        if (!currentIds.has(id)) {
          processedRipplesRef.current.delete(id);
        }
      });
      
      physics.forEach((point, i) => {
        const el = charsRef.current[i];
        if (!el || !point.originX) return;
        
        // Apply forces relative to character center
        const tempPoint = {
          x: point.originX + point.x,
          y: point.originY + point.y,
          vx: point.vx,
          vy: point.vy,
          originX: point.originX,
          originY: point.originY,
        };
        
        applyMouseForce(tempPoint, mouseX, mouseY, mouseVX, mouseVY, 120, 0.6);
        
        point.vx = tempPoint.vx;
        point.vy = tempPoint.vy;
        
        // Apply spring back to origin (which is 0,0 offset)
        const springPoint = { ...point, originX: 0, originY: 0 };
        applySpringForce(springPoint, { ...defaultSpring, damping: 0.88 });
        
        point.x = springPoint.x;
        point.y = springPoint.y;
        point.vx = springPoint.vx;
        point.vy = springPoint.vy;
        
        // Apply transform
        const skewX = point.vx * 0.5;
        const skewY = point.vy * 0.3;
        const scaleX = 1 + Math.abs(point.vx) * 0.01;
        const scaleY = 1 + Math.abs(point.vy) * 0.01;
        
        el.style.transform = `translate(${point.x}px, ${point.y}px) skew(${skewX}deg, ${skewY}deg) scale(${scaleX}, ${scaleY})`;
      });
      
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => cancelAnimationFrame(animationRef.current);
  }, [isInitialized, mouseX, mouseY, mouseVX, mouseVY, clickRipples]);
  
  return (
    <div ref={containerRef} className="inline-block">
      <Component className={className}>
        {characters.map((char, i) => (
          <span
            key={i}
            ref={(el) => { charsRef.current[i] = el; }}
            className="inline-block will-change-transform"
            style={{ 
              display: char === ' ' ? 'inline' : 'inline-block',
              whiteSpace: 'pre',
            }}
          >
            {char}
          </span>
        ))}
      </Component>
    </div>
  );
}
