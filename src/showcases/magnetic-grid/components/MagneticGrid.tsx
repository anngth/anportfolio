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
  velocity: number;
  brightness: number;
  targetBrightness: number;
}

interface WavePulse {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  strength: number;
  startTime: number;
}

interface MagneticGridProps {
  morphText?: string;
  morphProgress?: number;
}

const MagneticGrid = ({ morphText = "", morphProgress = 0 }: MagneticGridProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gridRef = useRef<GridElement[]>([]);
  const mouseRef = useRef({ ...OFFSCREEN });
  const wavesRef = useRef<WavePulse[]>([]);
  const animationRef = useRef<number>(0);
  const textPointsRef = useRef<{ x: number; y: number }[]>([]);

  const GRID_SPACING = 28;
  const DASH_LENGTH = 12;
  const INFLUENCE_RADIUS = 180;
  const WAVE_SPEED = 400;
  const WAVE_DURATION = 1200;

  const initGrid = useCallback((width: number, height: number) => {
    const grid: GridElement[] = [];
    const cols = Math.ceil(width / GRID_SPACING) + 2;
    const rows = Math.ceil(height / GRID_SPACING) + 2;

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        grid.push({
          x: col * GRID_SPACING,
          y: row * GRID_SPACING,
          baseAngle: 0,
          currentAngle: 0,
          targetAngle: 0,
          velocity: 0,
          brightness: 0.25,
          targetBrightness: 0.25,
        });
      }
    }
    return grid;
  }, []);

  const getTextPoints = useCallback((ctx: CanvasRenderingContext2D, text: string, width: number, height: number) => {
    if (!text) return [];

    const fontSize = Math.min(width * 0.08, 120);
    ctx.font = `bold ${fontSize}px "JetBrains Mono", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const offscreen = document.createElement("canvas");
    offscreen.width = width;
    offscreen.height = height;
    const offCtx = offscreen.getContext("2d");
    if (!offCtx) return [];

    offCtx.fillStyle = "white";
    offCtx.font = ctx.font;
    offCtx.textAlign = "center";
    offCtx.textBaseline = "middle";
    offCtx.fillText(text, width / 2, height / 2);

    const imageData = offCtx.getImageData(0, 0, width, height);
    const points: { x: number; y: number }[] = [];

    for (let y = 0; y < height; y += GRID_SPACING) {
      for (let x = 0; x < width; x += GRID_SPACING) {
        const i = (y * width + x) * 4;
        if (imageData.data[i + 3] > 128) {
          points.push({ x, y });
        }
      }
    }

    return points;
  }, []);

  const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.scale(dpr, dpr);
      gridRef.current = initGrid(window.innerWidth, window.innerHeight);
    };

    resize();
    window.addEventListener("resize", resize);

    let reducedMotion = matchesMedia(REDUCED_MOTION_QUERY);

    const stopTracking = trackPointer(
      (x, y) => {
        mouseRef.current = { x, y };
      },
      () => {
        mouseRef.current = { ...OFFSCREEN };
      },
    );

    const handleClick = (e: MouseEvent) => {
      if (reducedMotion) return;
      wavesRef.current.push({
        x: e.clientX,
        y: e.clientY,
        radius: 0,
        maxRadius: Math.max(window.innerWidth, window.innerHeight),
        strength: 1,
        startTime: performance.now(),
      });
    };

    window.addEventListener("click", handleClick);

    const animate = (time: number) => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      ctx.clearRect(0, 0, width, height);

      // Update text points for morphing
      if (morphText && morphProgress > 0) {
        textPointsRef.current = getTextPoints(ctx, morphText, width, height);
      }

      // Update waves
      wavesRef.current = wavesRef.current.filter((wave) => {
        const elapsed = time - wave.startTime;
        if (elapsed > WAVE_DURATION) return false;
        wave.radius = (elapsed / WAVE_DURATION) * wave.maxRadius;
        wave.strength = 1 - elapsed / WAVE_DURATION;
        return true;
      });

      // Update and draw grid elements
      const pointer = reducedMotion ? OFFSCREEN : mouseRef.current;

      gridRef.current.forEach((element) => {
        const dx = pointer.x - element.x;
        const dy = pointer.y - element.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Mouse magnetic influence
        if (distance < INFLUENCE_RADIUS && distance > 0) {
          const influence = Math.pow(1 - distance / INFLUENCE_RADIUS, 2);
          element.targetAngle = Math.atan2(dy, dx);
          element.targetBrightness = 0.25 + influence * 0.5;
        } else {
          element.targetAngle = element.baseAngle;
          element.targetBrightness = 0.25;
        }

        // Wave pulse influence
        wavesRef.current.forEach((wave) => {
          const wdx = element.x - wave.x;
          const wdy = element.y - wave.y;
          const wDist = Math.sqrt(wdx * wdx + wdy * wdy);
          const waveFront = wave.radius;
          const waveWidth = 80;

          if (Math.abs(wDist - waveFront) < waveWidth) {
            const waveInfluence = (1 - Math.abs(wDist - waveFront) / waveWidth) * wave.strength;
            element.velocity += waveInfluence * 0.3;
            element.targetBrightness = Math.min(1, element.targetBrightness + waveInfluence * 0.5);
          }
        });

        // Morphing influence
        if (morphProgress > 0 && textPointsRef.current.length > 0) {
          let closestPoint: { x: number; y: number } | null = null;
          let closestDist = Infinity;

          textPointsRef.current.forEach((point) => {
            const pdx = point.x - element.x;
            const pdy = point.y - element.y;
            const pDist = Math.sqrt(pdx * pdx + pdy * pdy);
            if (pDist < closestDist) {
              closestDist = pDist;
              closestPoint = point;
            }
          });

          if (closestPoint && closestDist < GRID_SPACING * 1.5) {
            const morphInfluence = easeOutCubic(morphProgress);
            element.targetBrightness = 0.25 + morphInfluence * 0.7;
            // Align dashes to form text pattern
            element.targetAngle = element.targetAngle * (1 - morphInfluence) + 0 * morphInfluence;
          }
        }

        if (reducedMotion) {
          // Static frame: jump straight to the resting state.
          element.velocity = 0;
          element.currentAngle = element.targetAngle;
          element.brightness = element.targetBrightness;
        } else {
          // Spring physics for angle
          const angleDiff = element.targetAngle - element.currentAngle;
          element.velocity += angleDiff * 0.08;
          element.velocity *= 0.85;
          element.currentAngle += element.velocity;

          // Smooth brightness transition
          element.brightness += (element.targetBrightness - element.brightness) * 0.1;
        }

        // Draw dash
        ctx.save();
        ctx.translate(element.x, element.y);
        ctx.rotate(element.currentAngle);

        const alpha = element.brightness;
        ctx.strokeStyle = `hsla(0, 0%, ${element.brightness * 100}%, ${alpha})`;
        ctx.lineWidth = 1.5;
        ctx.lineCap = "round";

        ctx.beginPath();
        ctx.moveTo(-DASH_LENGTH / 2, 0);
        ctx.lineTo(DASH_LENGTH / 2, 0);
        ctx.stroke();

        ctx.restore();
      });

      if (!reducedMotion && document.visibilityState !== "hidden") {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    const restart = () => {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = requestAnimationFrame(animate);
    };

    const stopWatchingMotion = onMediaChange(REDUCED_MOTION_QUERY, () => {
      reducedMotion = matchesMedia(REDUCED_MOTION_QUERY);
      wavesRef.current = [];
      restart();
    });

    // With reduced motion there is no loop, so redraw the still frame on resize.
    const handleResizeRedraw = () => {
      if (reducedMotion) restart();
    };
    window.addEventListener("resize", handleResizeRedraw);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        cancelAnimationFrame(animationRef.current);
      } else {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    if (document.visibilityState !== "hidden") {
      animationRef.current = requestAnimationFrame(animate);
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      cancelAnimationFrame(animationRef.current);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("resize", resize);
      window.removeEventListener("resize", handleResizeRedraw);
      stopTracking();
      stopWatchingMotion();
      window.removeEventListener("click", handleClick);
    };
  }, [initGrid, getTextPoints, morphText, morphProgress]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 cursor-crosshair"
      style={{
        background: "hsl(0, 0%, 3%)",
        viewTransitionName: "showcase-magnetic-grid",
      }}
    />
  );
};

export default MagneticGrid;
