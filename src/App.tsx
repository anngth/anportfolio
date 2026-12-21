import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { siteContent } from "./content";

const primaryLinks = [
  { label: "Email", href: `mailto:${siteContent.profile.email}`, external: false },
  { label: "GitHub", href: siteContent.profile.github, external: true },
  { label: "LinkedIn", href: siteContent.profile.linkedin, external: true },
  ...(siteContent.profile.resume !== "#"
    ? [{ label: "Resume", href: siteContent.profile.resume, external: true }]
    : []),
];

const ALL_CATEGORY = "All";

function ShowcasePreview({ variant }: { variant?: string }) {
  if (variant === "algorithmic") {
    return (
      <div
        className="showcase-preview showcase-preview--algorithmic"
        aria-hidden="true"
      >
        <span className="preview-prompt">
          <span className="preview-accent">&gt;_</span> INIT
        </span>
      </div>
    );
  }

  if (variant === "elastic") {
    return (
      <div
        className="showcase-preview showcase-preview--elastic"
        aria-hidden="true"
      >
        <svg viewBox="0 0 240 56" preserveAspectRatio="none">
          <path d="M0 14 Q 60 8, 120 22 T 240 16" />
          <path d="M0 28 Q 70 16, 125 34 T 240 28" />
          <path d="M0 42 Q 65 36, 130 46 T 240 40" />
          <circle cx="122" cy="28" r="3" />
        </svg>
      </div>
    );
  }

  if (variant === "magnetic") {
    return (
      <div
        className="showcase-preview showcase-preview--magnetic"
        aria-hidden="true"
      >
        <svg viewBox="0 0 240 56" preserveAspectRatio="xMidYMid slice">
          {[16, 40, 64, 88, 112, 136, 160, 184, 208, 232].map((x, i) =>
            [14, 28, 42].map((y, j) => {
              const angle = Math.round(
                Math.atan2(28 - y, 120 - x) * (180 / Math.PI),
              );
              return (
                <line
                  key={`${i}-${j}`}
                  x1={x - 5}
                  y1={y}
                  x2={x + 5}
                  y2={y}
                  transform={`rotate(${angle} ${x} ${y})`}
                />
              );
            }),
          )}
        </svg>
      </div>
    );
  }

  return (
    <div
      className="showcase-preview showcase-preview--default"
      aria-hidden="true"
    />
  );
}

function App() {
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORY);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [visibleRange, setVisibleRange] = useState({ start: 1, end: 3 });
  const railRef = useRef<HTMLDivElement>(null);

  const categories = useMemo(
    () => Array.from(new Set(siteContent.showcases.map((s) => s.category))),
    [],
  );

  const showFilters =
    siteContent.showcases.length > 3 && categories.length > 1;

  const filteredShowcases = useMemo(
    () =>
      selectedCategory === ALL_CATEGORY
        ? siteContent.showcases
        : siteContent.showcases.filter((s) => s.category === selectedCategory),
    [selectedCategory],
  );

  const updateScrollState = useCallback(() => {
    const rail = railRef.current;
    if (!rail) {
      setCanScrollPrev(false);
      setCanScrollNext(false);
      return;
    }

    const total = filteredShowcases.length;
    setCanScrollPrev(rail.scrollLeft > 2);
    setCanScrollNext(rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 2);

    const firstCard = rail.querySelector<HTMLElement>(".showcase-card");
    if (firstCard && total > 0) {
      const step = firstCard.offsetWidth + 16;
      const start = Math.min(total, Math.round(rail.scrollLeft / step) + 1);
      const visibleCount = Math.max(
        1,
        Math.round((rail.clientWidth + 16) / step),
      );
      const end = Math.min(total, start + visibleCount - 1);
      setVisibleRange({ start, end });
    } else {
      setVisibleRange({ start: 1, end: total });
    }
  }, [filteredShowcases.length]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) {
      return;
    }
    rail.scrollLeft = 0;
    updateScrollState();

    const observer = new ResizeObserver(updateScrollState);
    observer.observe(rail);
    return () => observer.disconnect();
  }, [filteredShowcases, updateScrollState]);

  const scrollRail = (direction: -1 | 1) => {
    const rail = railRef.current;
    if (!rail) {
      return;
    }
    const firstCard = rail.querySelector<HTMLElement>(".showcase-card");
    const step = firstCard ? firstCard.offsetWidth + 16 : rail.clientWidth / 3;
    rail.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  const showRailNav = canScrollPrev || canScrollNext;

  const handleRailKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!showRailNav) {
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollRail(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollRail(1);
    }
  };

  const totalLabel = String(filteredShowcases.length).padStart(2, "0");
  const counterLabel = showRailNav
    ? `${String(visibleRange.start).padStart(2, "0")}–${String(visibleRange.end).padStart(2, "0")} / ${totalLabel}`
    : totalLabel;

  return (
    <div className="site-shell">
      <header className="hero">
        <div className="identity">
          <p className="meta">
            {siteContent.profile.role} <span aria-hidden="true">/</span>{" "}
            {siteContent.profile.location}
          </p>
          <h1>{siteContent.profile.name}</h1>
        </div>
        <p className="positioning">{siteContent.profile.positioning}</p>
        <nav className="links" aria-label="Primary links">
          {primaryLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target={link.external ? "_blank" : undefined}
              rel={link.external ? "noopener noreferrer" : undefined}
            >
              {link.label}
            </a>
          ))}
        </nav>
      </header>

      <main className="showcases" aria-labelledby="showcases-heading">
        <div className="showcases-header">
          <div className="showcases-heading-group">
            <h2 className="eyebrow" id="showcases-heading">
              Interactive Showcases
            </h2>
            <span className="showcases-count" aria-live="polite">
              {counterLabel}
            </span>
          </div>

          {(showFilters || showRailNav) && (
            <div className="showcases-controls">
              {showFilters && (
                <div
                  className="showcase-filters"
                  role="tablist"
                  aria-label="Filter showcases by category"
                >
                  {[ALL_CATEGORY, ...categories].map((category) => {
                    const isActive = category === selectedCategory;
                    return (
                      <button
                        key={category}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        className={
                          isActive ? "filter-pill is-active" : "filter-pill"
                        }
                        onClick={() => setSelectedCategory(category)}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>
              )}

              {showRailNav && (
                <div className="rail-nav" aria-label="Scroll showcases">
                  <button
                    type="button"
                    className="rail-nav-btn"
                    onClick={() => scrollRail(-1)}
                    disabled={!canScrollPrev}
                    aria-label="Previous showcases"
                  >
                    &larr;
                  </button>
                  <button
                    type="button"
                    className="rail-nav-btn"
                    onClick={() => scrollRail(1)}
                    disabled={!canScrollNext}
                    aria-label="Next showcases"
                  >
                    &rarr;
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div
          className="showcase-rail"
          ref={railRef}
          onScroll={updateScrollState}
          onKeyDown={handleRailKeyDown}
        >
          {filteredShowcases.map((showcase, index) => (
            <a
              className="showcase-card"
              href={showcase.path}
              key={showcase.path}
            >
              <div className="showcase-card-top">
                <span className="showcase-index">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="showcase-arrow" aria-hidden="true">
                  ↗
                </span>
              </div>
              <ShowcasePreview variant={showcase.preview} />
              <div className="showcase-card-body">
                <h3>{showcase.name}</h3>
                <p>{showcase.description}</p>
              </div>
              <div className="showcase-card-meta">
                <span>{showcase.focus}</span>
                <span>{showcase.stack}</span>
              </div>
            </a>
          ))}
        </div>
      </main>

      <footer className="footer">
        <p>{siteContent.contact.availability}</p>
        <a
          className="footer-email"
          href={`mailto:${siteContent.profile.email}`}
        >
          {siteContent.profile.email}
        </a>
      </footer>
    </div>
  );
}

export default App;
