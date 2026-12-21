import { useEffect, useState } from "react";
import { siteContent } from "../../../../content";

const HeroSection = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section id="hero" className="section-container">
      <div className="text-center max-w-4xl mx-auto">
        <p
          className={`text-mono-sm mb-8 transition-all duration-1000 ${
            visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
          style={{ transitionDelay: "200ms" }}
        >
          {siteContent.profile.role}
        </p>

        <h1
          className={`text-display mb-6 transition-all duration-1000 ${
            visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
          style={{ transitionDelay: "400ms" }}
        >
          {siteContent.profile.name}
        </h1>

        <p
          className={`text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-12 transition-all duration-1000 ${
            visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
          style={{ transitionDelay: "600ms" }}
        >
          Building systems at the intersection of
          <br />
          mathematics and machine interaction
        </p>

        <div
          className={`flex flex-col sm:flex-row gap-6 justify-center items-center transition-all duration-1000 ${
            visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
          style={{ transitionDelay: "800ms" }}
        >
          <a href="#projects" className="link-underline text-sm tracking-wider">
            View Projects
          </a>
          <span className="hidden sm:block text-muted-foreground">—</span>
          <a href="#contact" className="link-underline text-sm tracking-wider">
            Get in Touch
          </a>
        </div>

        <div
          className={`mt-20 flex items-center justify-center gap-2 text-muted-foreground transition-all duration-1000 ${
            visible ? "opacity-100" : "opacity-0"
          }`}
          style={{ transitionDelay: "1200ms" }}
        >
          <span className="text-xs tracking-widest animate-pulse-slow">SCROLL</span>
          <div className="w-px h-8 bg-muted-foreground/30 animate-pulse-slow" />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
