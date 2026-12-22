import { useRef, useEffect, useMemo } from 'react';
import { Point, applySpringForce, applyMouseForce, applyClickImpulse, softSpring } from '../lib/physics';

interface ElasticMeshProps {
  mouseX: number;
  mouseY: number;
  mouseVX: number;
  mouseVY: number;
  clickRipples: Array<{ x: number; y: number; startTime: number; id: number }>;
}

export function ElasticMesh({ mouseX, mouseY, mouseVX, mouseVY, clickRipples }: ElasticMeshProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointsRef = useRef<Point[]>([]);
  const animationRef = useRef<number>(0);
  const processedRipplesRef = useRef<Set<number>>(new Set());
  
  const gridConfig = useMemo(() => ({
    cols: 40,
    rows: 25,
    spacing: 50,
  }), []);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      
      // Reinitialize points on resize
      const points: Point[] = [];
      const offsetX = (window.innerWidth - (gridConfig.cols - 1) * gridConfig.spacing) / 2;
      const offsetY = (window.innerHeight - (gridConfig.rows - 1) * gridConfig.spacing) / 2;
      
      for (let row = 0; row < gridConfig.rows; row++) {
        for (let col = 0; col < gridConfig.cols; col++) {
          const x = offsetX + col * gridConfig.spacing;
          const y = offsetY + row * gridConfig.spacing;
          points.push({
            x,
            y,
            vx: 0,
            vy: 0,
            originX: x,
            originY: y,
          });
        }
      }
      pointsRef.current = points;
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [gridConfig]);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const animate = () => {
      const points = pointsRef.current;
      
      // Apply click impulses for new ripples
      clickRipples.forEach((ripple) => {
        if (!processedRipplesRef.current.has(ripple.id)) {
          points.forEach((point) => {
            applyClickImpulse(point, ripple.x, ripple.y, 400, 20);
          });
          processedRipplesRef.current.add(ripple.id);
        }
      });
      
      // Clean up old ripple IDs
      const currentIds = new Set(clickRipples.map((r) => r.id));
      processedRipplesRef.current.forEach((id) => {
        if (!currentIds.has(id)) {
          processedRipplesRef.current.delete(id);
        }
      });
      
      // Update physics
      points.forEach((point) => {
        applyMouseForce(point, mouseX, mouseY, mouseVX, mouseVY, 180, 0.8);
        applySpringForce(point, softSpring);
      });
      
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw mesh lines
      ctx.strokeStyle = 'hsl(var(--mesh-line))';
      ctx.lineWidth = 0.5;
      
      for (let row = 0; row < gridConfig.rows; row++) {
        for (let col = 0; col < gridConfig.cols; col++) {
          const i = row * gridConfig.cols + col;
          const point = points[i];
          
          // Calculate displacement for opacity
          const dx = point.x - point.originX;
          const dy = point.y - point.originY;
          const displacement = Math.sqrt(dx * dx + dy * dy);
          const opacity = Math.min(0.15 + displacement * 0.02, 0.6);
          
          ctx.globalAlpha = opacity;
          
          // Horizontal line
          if (col < gridConfig.cols - 1) {
            const nextPoint = points[i + 1];
            ctx.beginPath();
            ctx.moveTo(point.x, point.y);
            ctx.lineTo(nextPoint.x, nextPoint.y);
            ctx.stroke();
          }
          
          // Vertical line
          if (row < gridConfig.rows - 1) {
            const belowPoint = points[i + gridConfig.cols];
            ctx.beginPath();
            ctx.moveTo(point.x, point.y);
            ctx.lineTo(belowPoint.x, belowPoint.y);
            ctx.stroke();
          }
        }
      }
      
      // Draw nodes with subtle glow at deformation points
      points.forEach((point) => {
        const dx = point.x - point.originX;
        const dy = point.y - point.originY;
        const displacement = Math.sqrt(dx * dx + dy * dy);
        
        if (displacement > 2) {
          const size = Math.min(1 + displacement * 0.03, 3);
          const alpha = Math.min(displacement * 0.05, 0.4);
          
          ctx.globalAlpha = alpha;
          ctx.fillStyle = 'hsl(var(--mesh-node))';
          ctx.beginPath();
          ctx.arc(point.x, point.y, size, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      
      ctx.globalAlpha = 1;
      
      if (document.visibilityState !== 'hidden') {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        cancelAnimationFrame(animationRef.current);
      } else {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = requestAnimationFrame(animate);
      }
    };
    
    if (document.visibilityState !== 'hidden') {
      animate();
    }
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      cancelAnimationFrame(animationRef.current);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [mouseX, mouseY, mouseVX, mouseVY, clickRipples, gridConfig]);
  
  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 0, viewTransitionName: 'showcase-elastic-surface' }}
    />
  );
}
