import { useEffect, useRef, useState } from "react";
import { siteContent } from "../../../../content";

interface Project {
  title: string;
  description: string;
  tech: string[];
  link: string;
  year: string;
}

const projects: Project[] = [
  {
    title: "Vector Engine",
    description:
      "High-performance 2D physics simulation engine with spatial partitioning and continuous collision detection.",
    tech: ["Rust", "WASM", "WebGL"],
    link: "#",
    year: "2024",
  },
  {
    title: "Meridian",
    description:
      "Distributed task scheduler with fault tolerance and exactly-once semantics for critical workloads.",
    tech: ["Go", "gRPC", "etcd"],
    link: "#",
    year: "2024",
  },
  {
    title: "Chromatic",
    description:
      "Real-time color grading system using neural network inference on GPU shaders.",
    tech: ["CUDA", "Python", "OpenGL"],
    link: "#",
    year: "2023",
  },
  {
    title: "Lattice",
    description:
      "Zero-copy serialization library achieving sub-microsecond encode/decode for networked applications.",
    tech: ["Rust", "SIMD", "Benchmarks"],
    link: "#",
    year: "2023",
  },
];

interface ProjectsSectionProps {
  onVisibilityChange?: (isVisible: boolean, text: string) => void;
}

const ProjectsSection = ({ onVisibilityChange }: ProjectsSectionProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [activeProject, setActiveProject] = useState<number | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting && entry.intersectionRatio > 0.3;
        setIsVisible(visible);
        onVisibilityChange?.(visible, "PROJECTS");
      },
      { threshold: [0, 0.3, 0.5, 0.7, 1] }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, [onVisibilityChange]);

  return (
    <section id="projects" ref={sectionRef} className="section-container py-32">
      <div className="max-w-5xl mx-auto w-full">
        <p
          className={`text-mono-sm mb-12 transition-all duration-700 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
        >
          Selected Work
        </p>

        <div className="space-y-1">
          {projects.map((project, index) => (
            <div
              key={project.title}
              className={`group border-t border-border py-8 transition-all duration-700 ${
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              }`}
              style={{ transitionDelay: `${index * 100}ms` }}
              onMouseEnter={() => setActiveProject(index)}
              onMouseLeave={() => setActiveProject(null)}
            >
              <a href={project.link} className="block">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-baseline gap-4 mb-3">
                      <h3
                        className={`text-2xl md:text-3xl font-medium transition-all duration-300 ${
                          activeProject === index ? "translate-x-2" : ""
                        }`}
                      >
                        {project.title}
                      </h3>
                      <span className="text-xs text-muted-foreground">{project.year}</span>
                    </div>

                    <p
                      className={`text-muted-foreground max-w-xl transition-all duration-300 ${
                        activeProject === index ? "text-foreground" : ""
                      }`}
                    >
                      {project.description}
                    </p>

                    <div className="flex flex-wrap gap-2 mt-4">
                      {project.tech.map((tech) => (
                        <span
                          key={tech}
                          className="text-xs text-muted-foreground px-2 py-1 border border-border/50"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div
                    className={`flex items-center gap-2 text-sm transition-all duration-300 ${
                      activeProject === index
                        ? "opacity-100 translate-x-0"
                        : "opacity-0 translate-x-4"
                    }`}
                  >
                    <span>View</span>
                    <span className="text-lg">→</span>
                  </div>
                </div>
              </a>
            </div>
          ))}
        </div>

        <div
          className={`mt-16 text-center transition-all duration-700 ${
            isVisible ? "opacity-100" : "opacity-0"
          }`}
          style={{ transitionDelay: "500ms" }}
        >
          <a
            href={siteContent.profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <span>View all projects on GitHub</span>
            <span>↗</span>
          </a>
        </div>
      </div>
    </section>
  );
};

export default ProjectsSection;
