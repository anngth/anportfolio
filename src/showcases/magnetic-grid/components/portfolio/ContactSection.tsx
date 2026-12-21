import { useEffect, useRef, useState } from "react";
import { siteContent } from "../../../../content";

const ContactSection = () => {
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

  const links = [
    { label: "GitHub", href: siteContent.profile.github, external: true },
    { label: "LinkedIn", href: siteContent.profile.linkedin, external: true },
    { label: "Email", href: `mailto:${siteContent.profile.email}`, external: false },
  ];

  return (
    <section id="contact" ref={sectionRef} className="section-container py-32">
      <div className="max-w-4xl mx-auto text-center">
        <p
          className={`text-mono-sm mb-8 transition-all duration-700 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
        >
          Contact
        </p>

        <h2
          className={`text-4xl md:text-5xl lg:text-6xl font-bold mb-8 transition-all duration-700 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
          style={{ transitionDelay: "100ms" }}
        >
          Let's build something
          <br />
          extraordinary.
        </h2>

        <p
          className={`text-muted-foreground mb-12 max-w-lg mx-auto transition-all duration-700 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
          style={{ transitionDelay: "200ms" }}
        >
          Currently open to consulting opportunities and interesting
          collaborations. If you're working on hard problems, I'd love to hear about them.
        </p>

        <div
          className={`flex flex-wrap justify-center gap-8 transition-all duration-700 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
          style={{ transitionDelay: "300ms" }}
        >
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target={link.external ? "_blank" : undefined}
              rel={link.external ? "noopener noreferrer" : undefined}
              className="group flex items-center gap-2 text-sm hover:text-foreground text-muted-foreground transition-colors"
            >
              <span className="link-underline">{link.label}</span>
              {link.external && (
                <span className="opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
              )}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
