import { useState, useCallback } from "react";
import { ShowcaseBar } from "../shared/ShowcaseBar";
import MagneticGrid from "./components/MagneticGrid";
import Navigation from "./components/portfolio/Navigation";
import HeroSection from "./components/portfolio/HeroSection";
import AboutSection from "./components/portfolio/AboutSection";
import ProjectsSection from "./components/portfolio/ProjectsSection";
import ContactSection from "./components/portfolio/ContactSection";
import Footer from "./components/portfolio/Footer";

const Index = () => {
  const [morphText, setMorphText] = useState("");
  const [morphProgress, setMorphProgress] = useState(0);

  const handleProjectsVisibility = useCallback((isVisible: boolean, text: string) => {
    setMorphText(text);
    setMorphProgress(isVisible ? 1 : 0);
  }, []);

  return (
    <div className="relative min-h-screen">
      {/* Interactive Grid Background */}
      <MagneticGrid morphText={morphText} morphProgress={morphProgress} />

      {/* Navigation */}
      <Navigation />

      {/* Main Content */}
      <main className="relative z-10">
        <HeroSection />
        <AboutSection />
        <ProjectsSection onVisibilityChange={handleProjectsVisibility} />
        <ContactSection />
      </main>

      {/* Footer */}
      <Footer />

      <ShowcaseBar current="magnetic-grid" tone="dark" />
    </div>
  );
};

export default Index;
