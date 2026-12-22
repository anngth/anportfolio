import { useEffect, useRef } from "react";
import {
  COARSE_POINTER_QUERY,
  REDUCED_MOTION_QUERY,
  matchesMedia,
  onMediaChange,
} from "./showcases/shared/motion";

type Variant = "algorithmic" | "elastic" | "magnetic";

type Painter = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  x: number,
  y: number,
) => void;

/** Where the simulated pointer rests, as a fraction of the strip. */
const REST: Record<Variant, { x: number; y: number }> = {
  algorithmic: { x: 0.72, y: 0.5 },
  elastic: { x: 0.5, y: 0.5 },
  magnetic: { x: 0.5, y: 0.5 },
};

const paintAlgorithmic: Painter = (ctx, width, height, x, y) => {
  const step = 12;
  const radius = 54;

  for (let gy = step / 2; gy < height; gy += step) {
    for (let gx = step / 2; gx < width; gx += step) {
      const distance = Math.hypot(gx - x, gy - y);
      if (distance >= radius) continue;
      const influence = 1 - distance / radius;
      ctx.fillStyle = `rgba(0, 229, 229, ${influence * 0.85})`;
      ctx.beginPath();
      ctx.arc(gx, gy, 1 + influence * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
};

const paintElastic: Painter = (ctx, width, height, x, y) => {
  const spread = 46;

  ctx.strokeStyle = "rgba(30, 26, 20, 0.28)";
  ctx.lineWidth = 1;

  for (const fraction of [0.25, 0.5, 0.75]) {
    const baseY = height * fraction;
    const gap = baseY - y;
    const direction = gap >= 0 ? 1 : -1;
    const reach = Math.exp(-(gap * gap) / (2 * 20 * 20));

    ctx.beginPath();
    for (let lx = 0; lx <= width; lx += 4) {
      const falloff = Math.exp(-((lx - x) ** 2) / (2 * spread * spread));
      const ly = baseY + direction * 9 * falloff * reach;
      if (lx === 0) {
        ctx.moveTo(lx, ly);
      } else {
        ctx.lineTo(lx, ly);
      }
    }
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(30, 26, 20, 0.45)";
  ctx.beginPath();
  ctx.arc(x, y, 3, 0, Math.PI * 2);
  ctx.fill();
};

const paintMagnetic: Painter = (ctx, width, height, x, y) => {
  const stepX = 24;
  const stepY = 14;
  const cols = Math.floor(width / stepX);
  const rows = Math.max(1, Math.floor(height / stepY) - 1);
  const offsetX = (width - (cols - 1) * stepX) / 2;
  const offsetY = (height - (rows - 1) * stepY) / 2;

  ctx.lineWidth = 1.3;
  ctx.lineCap = "round";

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const gx = offsetX + col * stepX;
      const gy = offsetY + row * stepY;
      const distance = Math.hypot(x - gx, y - gy);
      const influence = Math.max(0, 1 - distance / 90);

      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(Math.atan2(y - gy, x - gx) * Math.min(1, influence * 2.5));
      ctx.strokeStyle = `rgba(242, 242, 242, ${0.32 + influence * 0.6})`;
      ctx.beginPath();
      ctx.moveTo(-5, 0);
      ctx.lineTo(5, 0);
      ctx.stroke();
      ctx.restore();
    }
  }
};

const PAINTERS: Record<Variant, Painter> = {
  algorithmic: paintAlgorithmic,
  elastic: paintElastic,
  magnetic: paintMagnetic,
};

function isVariant(value: string | undefined): value is Variant {
  return value === "algorithmic" || value === "elastic" || value === "magnetic";
}

/**
 * A miniature of the showcase effect. It follows the pointer while the card is
 * hovered, drifts on its own on touch screens, and is a still frame when the
 * visitor prefers reduced motion.
 */
function PreviewCanvas({ variant }: { variant: Variant }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const card = canvas.closest<HTMLElement>(".showcase-card") ?? canvas;
    const paint = PAINTERS[variant];
    const rest = REST[variant];

    let width = 0;
    let height = 0;
    let frame = 0;
    let hovering = false;
    let visible = true;
    let reducedMotion = matchesMedia(REDUCED_MOTION_QUERY);
    let drifting = matchesMedia(COARSE_POINTER_QUERY);
    const position = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      paint(ctx, width, height, position.x, position.y);
    };

    const tick = (time: number) => {
      frame = 0;

      if (drifting && !hovering) {
        const seconds = time / 1000;
        target.x = width * (0.5 + 0.34 * Math.cos(seconds * 0.7));
        target.y = height * (0.5 + 0.3 * Math.sin(seconds * 1.1));
      }

      position.x += (target.x - position.x) * 0.14;
      position.y += (target.y - position.y) * 0.14;
      draw();

      const settled =
        Math.abs(target.x - position.x) < 0.3 &&
        Math.abs(target.y - position.y) < 0.3;
      if (visible && (!settled || (drifting && !hovering))) {
        frame = requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (reducedMotion) {
        position.x = target.x = width * rest.x;
        position.y = target.y = height * rest.y;
        draw();
        return;
      }
      if (!frame && visible && document.visibilityState !== "hidden") {
        frame = requestAnimationFrame(tick);
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      position.x = target.x = width * rest.x;
      position.y = target.y = height * rest.y;
      draw();
      wake();
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (reducedMotion || event.pointerType === "touch") return;
      const rect = canvas.getBoundingClientRect();
      hovering = true;
      // Clamp so the effect stays inside the strip while the pointer roams the card.
      target.x = Math.min(width, Math.max(0, event.clientX - rect.left));
      target.y = Math.min(height, Math.max(0, event.clientY - rect.top));
      wake();
    };

    const handlePointerLeave = () => {
      hovering = false;
      target.x = width * rest.x;
      target.y = height * rest.y;
      wake();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const intersectionObserver =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            wake();
          });
    intersectionObserver?.observe(canvas);

    const stopWatchingMotion = onMediaChange(REDUCED_MOTION_QUERY, () => {
      reducedMotion = matchesMedia(REDUCED_MOTION_QUERY);
      wake();
    });
    const stopWatchingPointer = onMediaChange(COARSE_POINTER_QUERY, () => {
      drifting = matchesMedia(COARSE_POINTER_QUERY);
      wake();
    });

    card.addEventListener("pointermove", handlePointerMove);
    card.addEventListener("pointerleave", handlePointerLeave);
    document.addEventListener("visibilitychange", wake);
    resize();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver?.disconnect();
      stopWatchingMotion();
      stopWatchingPointer();
      card.removeEventListener("pointermove", handlePointerMove);
      card.removeEventListener("pointerleave", handlePointerLeave);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [variant]);

  return <canvas ref={canvasRef} className="showcase-preview-canvas" />;
}

export function ShowcasePreview({
  variant,
  transitionName,
}: {
  variant?: string;
  transitionName?: string;
}) {
  const style = transitionName
    ? { viewTransitionName: transitionName }
    : undefined;

  if (!isVariant(variant)) {
    return (
      <div
        className="showcase-preview showcase-preview--default"
        style={style}
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      className={`showcase-preview showcase-preview--${variant}`}
      style={style}
      aria-hidden="true"
    >
      <PreviewCanvas variant={variant} />
      {variant === "algorithmic" && (
        <span className="preview-prompt">
          <span className="preview-accent">&gt;_</span> INIT
        </span>
      )}
    </div>
  );
}
