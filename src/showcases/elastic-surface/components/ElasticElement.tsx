import { useRef, useEffect, useState, ReactNode } from 'react';
import { Point, applySpringForce, applyMouseForce, applyClickImpulse, softSpring } from '../lib/physics';

interface ElasticElementProps {
  children: ReactNode;
  className?: string;
  mouseX: number;
  mouseY: number;
  mouseVX: number;
  mouseVY: number;
  clickRipples: Array<{ x: number; y: number; startTime: number; id: number }>;
  strength?: number;
  radius?: number;
}

export function ElasticElement({
  children,
  className = '',
  mouseX,
  mouseY,
  mouseVX,
  mouseVY,
  clickRipples,
  strength = 0.4,
  radius = 150,
}: ElasticElementProps) {
  const elementRef = useRef<HTMLDivElement>(null);
  const physicsRef = useRef<Point>({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    originX: 0,
    originY: 0,
  });
  const animationRef = useRef<number>(0);
  const processedRipplesRef = useRef<Set<number>>(new Set());
  const [isInitialized, setIsInitialized] = useState(false);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!elementRef.current) return;
      const rect = elementRef.current.getBoundingClientRect();
      physicsRef.current.originX = rect.left + rect.width / 2;
      physicsRef.current.originY = rect.top + rect.height / 2;
      setIsInitialized(true);
    }, 100);
    
    return () => clearTimeout(timer);
  }, []);
  
  useEffect(() => {
    if (!isInitialized) return;
    
    const animate = () => {
      const point = physicsRef.current;
      const el = elementRef.current;
      if (!el || !point.originX) {
        animationRef.current = requestAnimationFrame(animate);
        return;
      }
      
      // Apply click impulses
      clickRipples.forEach((ripple) => {
        if (!processedRipplesRef.current.has(ripple.id)) {
          applyClickImpulse(point, ripple.x, ripple.y, 400, 15);
          processedRipplesRef.current.add(ripple.id);
        }
      });
      
      // Clean up
      const currentIds = new Set(clickRipples.map((r) => r.id));
      processedRipplesRef.current.forEach((id) => {
        if (!currentIds.has(id)) {
          processedRipplesRef.current.delete(id);
        }
      });
      
      // Apply mouse force
      const tempPoint = {
        x: point.originX + point.x,
        y: point.originY + point.y,
        vx: point.vx,
        vy: point.vy,
        originX: point.originX,
        originY: point.originY,
      };
      
      applyMouseForce(tempPoint, mouseX, mouseY, mouseVX, mouseVY, radius, strength);
      
      point.vx = tempPoint.vx;
      point.vy = tempPoint.vy;
      
      // Spring back
      const springPoint = { ...point, originX: 0, originY: 0 };
      applySpringForce(springPoint, softSpring);
      
      point.x = springPoint.x;
      point.y = springPoint.y;
      point.vx = springPoint.vx;
      point.vy = springPoint.vy;
      
      // Apply transform with subtle rotation
      const rotation = point.vx * 0.1;
      const scale = 1 + Math.sqrt(point.vx * point.vx + point.vy * point.vy) * 0.002;
      
      el.style.transform = `translate(${point.x}px, ${point.y}px) rotate(${rotation}deg) scale(${scale})`;
      
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => cancelAnimationFrame(animationRef.current);
  }, [isInitialized, mouseX, mouseY, mouseVX, mouseVY, clickRipples, strength, radius]);
  
  return (
    <div ref={elementRef} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}
