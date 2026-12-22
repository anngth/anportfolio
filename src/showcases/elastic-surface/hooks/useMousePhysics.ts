import { useState, useEffect, useCallback, useRef } from 'react';
import { lerp } from '../lib/physics';

interface MouseState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  isMoving: boolean;
  speed: number;
}

interface ClickRipple {
  x: number;
  y: number;
  startTime: number;
  id: number;
}

export function useMousePhysics(enabled = true) {
  const [mouse, setMouse] = useState<MouseState>({
    x: typeof window !== 'undefined' ? window.innerWidth / 2 : 0,
    y: typeof window !== 'undefined' ? window.innerHeight / 2 : 0,
    vx: 0,
    vy: 0,
    isMoving: false,
    speed: 0,
  });
  
  const [clickRipples, setClickRipples] = useState<ClickRipple[]>([]);
  const rippleIdRef = useRef(0);
  
  const prevMouseRef = useRef({ x: mouse.x, y: mouse.y });
  const velocityRef = useRef({ vx: 0, vy: 0 });
  const moveTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    // Disabled (reduced motion): no listeners, so the surface stays at rest.
    if (!enabled) return;

    const updatePointer = (clientX: number, clientY: number) => {
      const newVx = clientX - prevMouseRef.current.x;
      const newVy = clientY - prevMouseRef.current.y;
      
      velocityRef.current = {
        vx: lerp(velocityRef.current.vx, newVx, 0.3),
        vy: lerp(velocityRef.current.vy, newVy, 0.3),
      };
      
      const speed = Math.sqrt(newVx * newVx + newVy * newVy);
      
      prevMouseRef.current = { x: clientX, y: clientY };
      
      setMouse({
        x: clientX,
        y: clientY,
        vx: velocityRef.current.vx,
        vy: velocityRef.current.vy,
        isMoving: true,
        speed,
      });
      
      if (moveTimeoutRef.current) {
        clearTimeout(moveTimeoutRef.current);
      }
      
      moveTimeoutRef.current = window.setTimeout(() => {
        setMouse((prev) => ({ ...prev, isMoving: false, speed: 0 }));
        velocityRef.current = { vx: 0, vy: 0 };
      }, 100);
    };

    const spawnRipple = (clientX: number, clientY: number) => {
      const newRipple: ClickRipple = {
        x: clientX,
        y: clientY,
        startTime: performance.now(),
        id: rippleIdRef.current++,
      };
      
      setClickRipples((prev) => [...prev, newRipple]);
      
      // Remove ripple after animation completes
      setTimeout(() => {
        setClickRipples((prev) => prev.filter((r) => r.id !== newRipple.id));
      }, 1500);
    };

    const isInsideNav = (target: EventTarget | null) =>
      target instanceof Element &&
      Boolean(target.closest('[data-showcase-bar]'));

    const handleMouseMove = (e: MouseEvent) => {
      updatePointer(e.clientX, e.clientY);
    };
    
    const handleClick = (e: MouseEvent) => {
      if (isInsideNav(e.target)) return;
      spawnRipple(e.clientX, e.clientY);
    };

    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      updatePointer(touch.clientX, touch.clientY);
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (isInsideNav(e.target)) return;
      const touch = e.touches[0];
      if (!touch) return;
      updatePointer(touch.clientX, touch.clientY);
      spawnRipple(touch.clientX, touch.clientY);
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('click', handleClick);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleClick);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchstart', handleTouchStart);
      if (moveTimeoutRef.current) {
        clearTimeout(moveTimeoutRef.current);
      }
    };
  }, [enabled]);
  
  const triggerRipple = useCallback((x: number, y: number) => {
    const newRipple: ClickRipple = {
      x,
      y,
      startTime: performance.now(),
      id: rippleIdRef.current++,
    };
    
    setClickRipples((prev) => [...prev, newRipple]);
    
    setTimeout(() => {
      setClickRipples((prev) => prev.filter((r) => r.id !== newRipple.id));
    }, 1500);
  }, []);
  
  return { mouse, clickRipples, triggerRipple };
}
