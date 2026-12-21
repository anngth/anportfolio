import { useEffect, useState } from 'react';

interface ClickRippleProps {
  ripples: Array<{ x: number; y: number; startTime: number; id: number }>;
}

export function ClickRipple({ ripples }: ClickRippleProps) {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 5 }}>
      {ripples.map((ripple) => (
        <RippleCircle key={ripple.id} x={ripple.x} y={ripple.y} />
      ))}
    </div>
  );
}

function RippleCircle({ x, y }: { x: number; y: number }) {
  const [scale, setScale] = useState(0);
  const [opacity, setOpacity] = useState(0.3);
  
  useEffect(() => {
    let animationFrame: number;
    const startTime = performance.now();
    const duration = 1200;
    
    const animate = () => {
      const elapsed = performance.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Elastic easing out
      const elasticProgress = 1 - Math.pow(1 - progress, 3);
      
      setScale(elasticProgress * 3);
      setOpacity(0.3 * (1 - progress));
      
      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };
    
    animate();
    
    return () => cancelAnimationFrame(animationFrame);
  }, []);
  
  return (
    <div
      className="absolute rounded-full border border-ripple"
      style={{
        left: x,
        top: y,
        width: 200,
        height: 200,
        transform: `translate(-50%, -50%) scale(${scale})`,
        opacity,
      }}
    />
  );
}
