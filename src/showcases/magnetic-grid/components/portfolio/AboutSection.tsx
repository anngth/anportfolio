import { useEffect, useRef, useState } from "react";

const AboutSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const skills = [
    { category: "Languages", items: ["Rust", "TypeScript", "Go", "Python"] },
    { category: "Systems", items: ["Distributed", "Real-time", "Graphics"] },
    { category: "Focus", items: ["Algorithms", "Performance", "Architecture"] },
  ];

  return (
    <section id="about" ref={sectionRef} className="section-container">
      <div className="max-w-4xl mx-auto">
        <div className="grid md:grid-cols-2 gap-16">
          <div>
            <p
              className={`text-mono-sm mb-6 transition-all duration-700 ${
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              }`}
            >
              About
            </p>

            <div
              className={`space-y-6 text-muted-foreground transition-all duration-700 ${
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              }`}
              style={{ transitionDelay: "200ms" }}
            >
              <p className="leading-relaxed">
                I engineer software that operates at the edge of computational possibility.
                My work focuses on systems where precision matters — where every CPU cycle
                and memory allocation is intentional.
              </p>
              <p className="leading-relaxed">
                With a background in computer graphics and distributed systems, I build
                tools that make complex problems tractable through elegant algorithmic design.
              </p>
            </div>
          </div>

          <div>
            <p
              className={`text-mono-sm mb-6 transition-all duration-700 ${
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              }`}
              style={{ transitionDelay: "100ms" }}
            >
              Expertise
            </p>

            <div className="space-y-8">
              {skills.map((skill, index) => (
                <div
                  key={skill.category}
                  className={`transition-all duration-700 ${
                    isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                  }`}
                  style={{ transitionDelay: `${300 + index * 100}ms` }}
                >
                  <p className="text-xs text-muted-foreground mb-3">{skill.category}</p>
                  <div className="flex flex-wrap gap-3">
                    {skill.items.map((item) => (
                      <span
                        key={item}
                        className="px-3 py-1 border border-border text-sm hover:border-foreground hover:text-foreground transition-colors duration-200"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div
          className={`mt-20 pt-12 border-t border-border transition-all duration-700 ${
            isVisible ? "opacity-100" : "opacity-0"
          }`}
          style={{ transitionDelay: "600ms" }}
        >
          <div className="flex flex-wrap justify-between gap-8 text-center md:text-left">
            <div>
              <p className="text-3xl font-bold mb-1">8+</p>
              <p className="text-xs text-muted-foreground">Years Experience</p>
            </div>
            <div>
              <p className="text-3xl font-bold mb-1">40+</p>
              <p className="text-xs text-muted-foreground">Open Source Projects</p>
            </div>
            <div>
              <p className="text-3xl font-bold mb-1">12K</p>
              <p className="text-xs text-muted-foreground">GitHub Stars</p>
            </div>
            <div>
              <p className="text-3xl font-bold mb-1">∞</p>
              <p className="text-xs text-muted-foreground">Curiosity</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
