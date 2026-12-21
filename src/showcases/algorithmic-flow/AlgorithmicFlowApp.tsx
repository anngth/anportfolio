import { motion } from "framer-motion";
import { siteContent } from "../../content";
import { ShowcaseBar } from "../shared/ShowcaseBar";
import { MagneticGrid } from "./components/MagneticGrid";
import { Navigation } from "./components/Navigation";
import { Section } from "./components/Section";
import { DecodingText } from "./components/DecodingText";
import { TypewriterText } from "./components/TypewriterText";
import { ProjectCard } from "./components/ProjectCard";
import { SkillBar } from "./components/SkillBar";
import { ContactForm } from "./components/ContactForm";
import { AsciiDivider } from "./components/AsciiDivider";

const PROJECTS = [
  {
    title: "Neural Pattern Engine",
    description: "A high-performance pattern recognition system built with WebGL shaders and custom neural network implementations. Processes visual data in real-time.",
    tech: ["WebGL", "GLSL", "TypeScript", "TensorFlow.js"],
  },
  {
    title: "Distributed Graph Solver",
    description: "Algorithm visualization platform for complex graph problems. Features step-by-step breakdowns of Dijkstra, A*, and custom heuristic pathfinding.",
    tech: ["Rust", "WebAssembly", "Canvas API", "React"],
  },
  {
    title: "Quantum State Simulator",
    description: "Educational tool simulating quantum computing principles. Visualizes qubit states, entanglement, and basic quantum gates in an interactive environment.",
    tech: ["Python", "NumPy", "Three.js", "FastAPI"],
  },
  {
    title: "Procedural Terrain System",
    description: "Real-time procedural generation using Perlin noise, erosion simulation, and biome distribution algorithms. Infinite explorable landscapes.",
    tech: ["C++", "OpenGL", "CUDA", "ImGui"],
  },
];

const SKILLS = [
  { name: "Algorithms & Data Structures", level: 95 },
  { name: "Systems Programming", level: 88 },
  { name: "Graphics & Visualization", level: 85 },
  { name: "Machine Learning", level: 78 },
  { name: "Distributed Systems", level: 82 },
];

const TYPING_TEXTS = [
  "Algorithm Engineer",
  "Systems Architect",
  "Graphics Programmer",
  "Problem Solver",
];

export default function Index() {
  return (
    <div className="relative bg-background min-h-screen">
      {/* Magnetic Grid Background */}
      <MagneticGrid />
      
      {/* Navigation */}
      <Navigation />

      {/* Content Layer */}
      <main className="content-layer relative z-10">
        {/* Hero Section */}
        <Section id="home" className="min-h-screen">
          <div className="text-center">
            <motion.div
              className="text-xs text-muted-foreground mb-6 font-mono"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              {"// SYSTEM INITIALIZED"}
            </motion.div>

            <motion.h1
              className="text-5xl md:text-7xl lg:text-8xl font-mono font-bold mb-6"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
            >
              <DecodingText 
                text={siteContent.profile.name.toUpperCase()} 
                className="text-foreground"
                delay={800}
                speed={60}
              />
            </motion.h1>

            <motion.div
              className="text-lg md:text-xl text-muted-foreground mb-8 h-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5 }}
            >
              <span className="text-primary mr-2">{">"}</span>
              <TypewriterText texts={TYPING_TEXTS} />
            </motion.div>

            <motion.div
              className="flex items-center justify-center gap-8 text-xs font-mono text-muted-foreground"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2 }}
            >
              <span>[scroll to explore]</span>
              <span className="text-primary animate-bounce">↓</span>
              <span>[click for ripple]</span>
            </motion.div>
          </div>
        </Section>

        <AsciiDivider className="my-12" />

        {/* About Section */}
        <Section id="about">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <div className="text-xs text-muted-foreground mb-4 font-mono">
              {"// ABOUT.PROFILE"}
            </div>
            
            <h2 className="text-3xl md:text-4xl font-mono font-bold mb-8">
              <DecodingText text="ABOUT ME" delay={200} />
            </h2>

            <div className="grid md:grid-cols-2 gap-12">
              <div className="space-y-6">
                <p className="text-muted-foreground leading-relaxed">
                  I build systems that think. My work lives at the intersection of 
                  <span className="text-primary"> algorithms</span>, 
                  <span className="text-accent"> visualization</span>, and 
                  <span className="text-foreground"> performance</span>.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Every project is an experiment in computational elegance. 
                  I believe the best solutions are those that reveal their logic 
                  through motion, interaction, and carefully crafted feedback loops.
                </p>
                <div className="pt-4 border-t border-border">
                  <div className="text-xs text-muted-foreground font-mono mb-2">
                    {">"} STATUS
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-accent rounded-full animate-pulse" />
                    <span className="text-sm text-foreground">Available for new projects</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="text-xs text-muted-foreground font-mono mb-4">
                  {">"} CORE_COMPETENCIES
                </div>
                {SKILLS.map((skill, i) => (
                  <SkillBar key={skill.name} {...skill} index={i} />
                ))}
              </div>
            </div>
          </motion.div>
        </Section>

        <AsciiDivider className="my-12" />

        {/* Projects Section */}
        <Section id="projects">
          <div className="text-xs text-muted-foreground mb-4 font-mono">
            {"// PROJECTS.REPOSITORY"}
          </div>

          <h2 className="text-3xl md:text-4xl font-mono font-bold mb-12">
            <DecodingText text="SELECTED WORKS" delay={200} />
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            {PROJECTS.map((project, i) => (
              <ProjectCard key={project.title} {...project} index={i} />
            ))}
          </div>

          <motion.div
            className="mt-12 text-center"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            viewport={{ once: true }}
          >
            <a
              href={siteContent.profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground 
                hover:text-primary transition-colors font-mono group"
            >
              <span>[</span>
              <span className="group-hover:glow-primary">VIEW ALL PROJECTS</span>
              <span>→]</span>
            </a>
          </motion.div>
        </Section>

        <AsciiDivider className="my-12" />

        {/* Contact Section */}
        <Section id="contact">
          <div className="max-w-xl mx-auto">
            <div className="text-xs text-muted-foreground mb-4 font-mono">
              {"// CONTACT.INTERFACE"}
            </div>

            <h2 className="text-3xl md:text-4xl font-mono font-bold mb-4">
              <DecodingText text="ESTABLISH CONNECTION" delay={200} />
            </h2>

            <p className="text-muted-foreground mb-8">
              Ready to collaborate on your next algorithmic challenge? 
              Let's compute something extraordinary together.
            </p>

            <ContactForm />

            <motion.div
              className="mt-12 pt-8 border-t border-border"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              viewport={{ once: true }}
            >
              <div className="text-xs text-muted-foreground font-mono mb-4">
                {">"} ALTERNATIVE_CHANNELS
              </div>
              <div className="flex flex-wrap gap-6 text-sm font-mono">
                {[
                  { label: "GitHub", href: siteContent.profile.github, external: true },
                  { label: "LinkedIn", href: siteContent.profile.linkedin, external: true },
                  { label: "Email", href: `mailto:${siteContent.profile.email}`, external: false },
                ].map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target={link.external ? "_blank" : undefined}
                    rel={link.external ? "noopener noreferrer" : undefined}
                    className="text-muted-foreground hover:text-primary transition-all 
                      hover:glow-primary"
                  >
                    [{link.label}]
                  </a>
                ))}
              </div>
            </motion.div>
          </div>
        </Section>

        {/* Footer */}
        <footer className="py-8 pb-24 px-6 border-t border-border">
          <div className="max-w-6xl mx-auto flex items-center justify-between text-xs font-mono text-muted-foreground">
            <span>
              © {new Date().getFullYear()} {siteContent.profile.name.toUpperCase()} // ALL SYSTEMS OPERATIONAL
            </span>
            <span className="hidden md:block">
              BUILT WITH <span className="text-primary">{"<ALGORITHMS/>"}</span>
            </span>
            <span>v1.0.0</span>
          </div>
        </footer>
      </main>

      <ShowcaseBar current="algorithmic-flow" tone="dark" />
    </div>
  );
}
