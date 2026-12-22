import { siteContent } from '../../content';
import { ShowcaseBar } from '../shared/ShowcaseBar';
import {
  COARSE_POINTER_QUERY,
  useMediaQuery,
  usePrefersReducedMotion,
} from '../shared/motion';
import { useMousePhysics } from './hooks/useMousePhysics';
import { ElasticMesh } from './components/ElasticMesh';
import { ElasticText } from './components/ElasticText';
import { ElasticElement } from './components/ElasticElement';
import { ClickRipple } from './components/ClickRipple';
import { CursorGlow } from './components/CursorGlow';
import { CustomCursor } from './components/CustomCursor';

const Index = () => {
  const reducedMotion = usePrefersReducedMotion();
  const isTouch = useMediaQuery(COARSE_POINTER_QUERY);
  const { mouse, clickRipples } = useMousePhysics(!reducedMotion);
  
  return (
    <div className="fixed inset-0 bg-background overflow-hidden select-none">
      {/* Background elastic mesh */}
      <ElasticMesh
        mouseX={mouse.x}
        mouseY={mouse.y}
        mouseVX={mouse.vx}
        mouseVY={mouse.vy}
        clickRipples={clickRipples}
      />
      
      {/* Cursor glow effect */}
      {!reducedMotion && (
        <CursorGlow mouseX={mouse.x} mouseY={mouse.y} speed={mouse.speed} />
      )}
      
      {/* Click ripple effects */}
      <ClickRipple ripples={clickRipples} />
      
      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-8">
        {/* Hero text */}
        <div className="text-center mb-12">
          <ElasticText
            as="h1"
            className="elastic-heading text-6xl md:text-8xl lg:text-9xl mb-6"
            mouseX={mouse.x}
            mouseY={mouse.y}
            mouseVX={mouse.vx}
            mouseVY={mouse.vy}
            clickRipples={clickRipples}
          >
            Elastic
          </ElasticText>
          
          <ElasticText
            as="h2"
            className="elastic-heading text-4xl md:text-6xl lg:text-7xl text-muted-foreground"
            mouseX={mouse.x}
            mouseY={mouse.y}
            mouseVX={mouse.vx}
            mouseVY={mouse.vy}
            clickRipples={clickRipples}
          >
            World
          </ElasticText>
        </div>
        
        {/* Subtext */}
        <ElasticElement
          className="max-w-md text-center"
          mouseX={mouse.x}
          mouseY={mouse.y}
          mouseVX={mouse.vx}
          mouseVY={mouse.vy}
          clickRipples={clickRipples}
          strength={0.3}
          radius={200}
        >
          <p className="elastic-subtext text-lg md:text-xl leading-relaxed">
            {reducedMotion ? (
              <>
                A spring-physics surface, shown at rest.
                <br />
                Motion is off because your system asks for reduced motion.
              </>
            ) : isTouch ? (
              <>
                Drag your finger to deform the surface.
                <br />
                Tap to create ripples.
              </>
            ) : (
              <>
                Move your cursor to deform the surface.
                <br />
                Click to create ripples.
              </>
            )}
          </p>
        </ElasticElement>
        
        {/* Corner elements */}
        <ElasticElement
          className="fixed bottom-20 md:bottom-8 left-8"
          mouseX={mouse.x}
          mouseY={mouse.y}
          mouseVX={mouse.vx}
          mouseVY={mouse.vy}
          clickRipples={clickRipples}
          strength={0.5}
          radius={120}
        >
          <span className="elastic-subtext text-sm tracking-widest uppercase">
            Tension
          </span>
        </ElasticElement>
        
        <ElasticElement
          className="fixed bottom-20 md:bottom-8 right-8"
          mouseX={mouse.x}
          mouseY={mouse.y}
          mouseVX={mouse.vx}
          mouseVY={mouse.vy}
          clickRipples={clickRipples}
          strength={0.5}
          radius={120}
        >
          <span className="elastic-subtext text-sm tracking-widest uppercase">
            Release
          </span>
        </ElasticElement>
        
        <ElasticElement
          className="fixed top-8 left-8"
          mouseX={mouse.x}
          mouseY={mouse.y}
          mouseVX={mouse.vx}
          mouseVY={mouse.vy}
          clickRipples={clickRipples}
          strength={0.4}
          radius={100}
        >
          <span className="elastic-subtext text-xs tracking-widest">
            ●
          </span>
        </ElasticElement>
        
        <ElasticElement
          className="fixed top-8 right-8"
          mouseX={mouse.x}
          mouseY={mouse.y}
          mouseVX={mouse.vx}
          mouseVY={mouse.vy}
          clickRipples={clickRipples}
          strength={0.4}
          radius={100}
        >
          <span className="elastic-subtext text-xs tracking-widest uppercase">
            {siteContent.profile.name}
          </span>
        </ElasticElement>
      </div>
      
      {/* Custom cursor */}
      {!reducedMotion && !isTouch && (
        <CustomCursor mouseX={mouse.x} mouseY={mouse.y} speed={mouse.speed} />
      )}

      <ShowcaseBar current="elastic-surface" tone="light" />
    </div>
  );
};

export default Index;
