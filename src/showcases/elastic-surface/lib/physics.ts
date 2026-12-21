// Spring physics utilities for elastic deformation

export interface Point {
  x: number;
  y: number;
  vx: number;
  vy: number;
  originX: number;
  originY: number;
}

export interface SpringConfig {
  stiffness: number;
  damping: number;
  mass: number;
}

export const defaultSpring: SpringConfig = {
  stiffness: 0.03,
  damping: 0.85,
  mass: 1,
};

export const softSpring: SpringConfig = {
  stiffness: 0.015,
  damping: 0.92,
  mass: 1.5,
};

export function applySpringForce(
  point: Point,
  config: SpringConfig = defaultSpring
): void {
  const dx = point.originX - point.x;
  const dy = point.originY - point.y;
  
  const ax = (dx * config.stiffness) / config.mass;
  const ay = (dy * config.stiffness) / config.mass;
  
  point.vx += ax;
  point.vy += ay;
  
  point.vx *= config.damping;
  point.vy *= config.damping;
  
  point.x += point.vx;
  point.y += point.vy;
}

export function applyMouseForce(
  point: Point,
  mouseX: number,
  mouseY: number,
  mouseVX: number,
  mouseVY: number,
  radius: number = 150,
  strength: number = 0.5
): void {
  const dx = point.x - mouseX;
  const dy = point.y - mouseY;
  const distance = Math.sqrt(dx * dx + dy * dy);
  
  if (distance < radius && distance > 0) {
    const force = (1 - distance / radius) * strength;
    const mouseSpeed = Math.sqrt(mouseVX * mouseVX + mouseVY * mouseVY);
    const speedMultiplier = Math.min(mouseSpeed * 0.1, 3);
    
    point.vx += (dx / distance) * force * speedMultiplier;
    point.vy += (dy / distance) * force * speedMultiplier;
  }
}

export function applyClickImpulse(
  point: Point,
  clickX: number,
  clickY: number,
  radius: number = 300,
  strength: number = 15
): void {
  const dx = point.x - clickX;
  const dy = point.y - clickY;
  const distance = Math.sqrt(dx * dx + dy * dy);
  
  if (distance < radius && distance > 0) {
    const force = (1 - distance / radius) * strength;
    point.vx += (dx / distance) * force;
    point.vy += (dy / distance) * force;
  }
}

export function createWaveRipple(
  points: Point[],
  originX: number,
  originY: number,
  time: number,
  waveSpeed: number = 200,
  amplitude: number = 5,
  decay: number = 0.003
): void {
  points.forEach((point) => {
    const dx = point.originX - originX;
    const dy = point.originY - originY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    const waveRadius = time * waveSpeed;
    const waveWidth = 100;
    
    if (Math.abs(distance - waveRadius) < waveWidth) {
      const wavePhase = (distance - waveRadius) / waveWidth;
      const waveForce = Math.cos(wavePhase * Math.PI) * amplitude * Math.exp(-distance * decay);
      
      if (distance > 0) {
        point.vx += (dx / distance) * waveForce * 0.1;
        point.vy += (dy / distance) * waveForce * 0.1;
      }
    }
  });
}

export function lerp(start: number, end: number, factor: number): number {
  return start + (end - start) * factor;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
