import { useEffect, useRef, useCallback } from "react";
import {
  REDUCED_MOTION_QUERY,
  matchesMedia,
  onMediaChange,
  trackPointer,
} from "../../shared/motion";

const OFFSCREEN = { x: -1000, y: -1000 };

interface GridElement {
  x: number;
  y: number;
  baseAngle: number;
  currentAngle: number;
  targetAngle: number;
  brightness: number;
  targetBrightness: number;
  velocityAngle: number;
  char: string;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  startTime: number;
}

const CHARS = ["—", "–", "/", "\\", "|", "+", "<", ">", "="];
const GRID_SIZE = 28;
const MAGNETIC_RADIUS = 180;
const RIPPLE_FORCE = 8;
const ROTATION_SMOOTHING = 0.08;
const BRIGHTNESS_SMOOTHING = 0.12;
const SPRING_STRENGTH = 0.015;
const DAMPING = 0.92;

export function MagneticGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gridRef = useRef<GridElement[]>([]);
  const mouseRef = useRef({ ...OFFSCREEN });
  const reducedMotionRef = useRef(false);
  const ripplesRef = useRef<Ripple[]>([]);
  const animationRef = useRef<number | undefined>(undefined);

  const initGrid = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const cols = Math.ceil(window.innerWidth / GRID_SIZE) + 2;
    const rows = Math.ceil(window.innerHeight / GRID_SIZE) + 2;
    
    gridRef.current = [];
    
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        gridRef.current.push({
          x: col * GRID_SIZE + GRID_SIZE / 2,
          y: row * GRID_SIZE + GRID_SIZE / 2,
          baseAngle: 0,
          currentAngle: 0,
          targetAngle: 0,
          brightness: 0.18,
          targetBrightness: 0.18,
          velocityAngle: 0,
          char: CHARS[Math.floor(Math.random() * CHARS.length)],
        });
      }
    }
  }, []);

  const updateGrid = useCallback(() => {
    const reducedMotion = reducedMotionRef.current;
    const mouse = reducedMotion ? OFFSCREEN : mouseRef.current;
    const ripples = ripplesRef.current;
    const now = performance.now();

    // Clean up old ripples
    ripplesRef.current = ripples.filter(r => r.radius < r.maxRadius);

    for (const el of gridRef.current) {
      const dx = mouse.x - el.x;
      const dy = mouse.y - el.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Magnetic cursor effect
      if (dist < MAGNETIC_RADIUS && dist > 0) {
        const influence = 1 - dist / MAGNETIC_RADIUS;
        const angle = Math.atan2(dy, dx);
        el.targetAngle = angle;
        el.targetBrightness = 0.18 + influence * 0.82;
      } else {
        el.targetAngle = el.baseAngle;
        el.targetBrightness = 0.18;
      }

      // Ripple effects
      for (const ripple of ripplesRef.current) {
        const rdx = el.x - ripple.x;
        const rdy = el.y - ripple.y;
        const rDist = Math.sqrt(rdx * rdx + rdy * rdy);
        const rippleEdge = ripple.radius;
        const waveWidth = 100;
        
        if (rDist > rippleEdge - waveWidth && rDist < rippleEdge + waveWidth) {
          const waveProgress = 1 - Math.abs(rDist - rippleEdge) / waveWidth;
          el.velocityAngle += (waveProgress * RIPPLE_FORCE * Math.sin(now * 0.02)) * 0.1;
          el.targetBrightness = Math.min(1, el.targetBrightness + waveProgress * 0.5);
        }
      }

      if (reducedMotion) {
        // Static frame: jump straight to the resting state.
        el.velocityAngle = 0;
        el.currentAngle = el.targetAngle;
        el.brightness = el.targetBrightness;
        continue;
      }

      // Spring physics for angle
      const angleDiff = el.targetAngle - el.currentAngle;
      el.velocityAngle += angleDiff * SPRING_STRENGTH;
      el.velocityAngle *= DAMPING;
      el.currentAngle += el.velocityAngle + (angleDiff * ROTATION_SMOOTHING);

      // Smooth brightness transition
      el.brightness += (el.targetBrightness - el.brightness) * BRIGHTNESS_SMOOTHING;
    }

    // Update ripple radii
    for (const ripple of ripplesRef.current) {
      const elapsed = now - ripple.startTime;
      ripple.radius = elapsed * 0.5; // Speed of ripple expansion
    }
  }, []);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    
    for (const el of gridRef.current) {
      ctx.save();
      ctx.translate(el.x, el.y);
      ctx.rotate(el.currentAngle);
      
      // Interpolate color from dim gray to cyan based on brightness
      const hue = 180;
      const saturation = el.brightness > 0.3 ? 100 : 0;
      const lightness = 15 + el.brightness * 50;
      
      ctx.fillStyle = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
      ctx.font = "14px JetBrains Mono";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(el.char, 0, 0);
      
      ctx.restore();
    }
  }, []);

  const animate = useCallback(() => {
    if (document.visibilityState === "hidden") return;
    updateGrid();
    render();
    // With reduced motion a single still frame is drawn and the loop stops.
    animationRef.current = reducedMotionRef.current
      ? undefined
      : requestAnimationFrame(animate);
  }, [updateGrid, render]);

  const handleClick = useCallback((e: MouseEvent) => {
    if (reducedMotionRef.current) return;
    ripplesRef.current.push({
      x: e.clientX,
      y: e.clientY,
      radius: 0,
      maxRadius: Math.max(window.innerWidth, window.innerHeight),
      startTime: performance.now(),
    });
  }, []);

  const handleResize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    // Back the canvas with device pixels so glyphs stay sharp on dense screens.
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    canvas.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0);
    initGrid();

    if (reducedMotionRef.current && animationRef.current === undefined) {
      animationRef.current = requestAnimationFrame(animate);
    }
  }, [initGrid, animate]);

  useEffect(() => {
    reducedMotionRef.current = matchesMedia(REDUCED_MOTION_QUERY);
    handleResize();

    const stopTracking = trackPointer(
      (x, y) => {
        mouseRef.current = { x, y };
      },
      () => {
        mouseRef.current = { ...OFFSCREEN };
      },
    );
    const stopWatchingMotion = onMediaChange(REDUCED_MOTION_QUERY, () => {
      reducedMotionRef.current = matchesMedia(REDUCED_MOTION_QUERY);
      ripplesRef.current = [];
      if (animationRef.current === undefined) {
        animationRef.current = requestAnimationFrame(animate);
      }
    });
    window.addEventListener("click", handleClick);
    window.addEventListener("resize", handleResize);
    
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        if (animationRef.current !== undefined) {
          cancelAnimationFrame(animationRef.current);
          animationRef.current = undefined;
        }
      } else if (animationRef.current === undefined) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    if (document.visibilityState !== "hidden" && animationRef.current === undefined) {
      animationRef.current = requestAnimationFrame(animate);
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      stopTracking();
      stopWatchingMotion();
      window.removeEventListener("click", handleClick);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (animationRef.current !== undefined) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = undefined;
      }
    };
  }, [handleClick, handleResize, animate]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none"
      style={{
        background: "transparent",
        viewTransitionName: "showcase-algorithmic-flow",
      }}
    />
  );
}
