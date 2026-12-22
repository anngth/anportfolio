import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { siteContent } from "../../content";

interface ShowcaseBarProps {
  current: string;
  tone: "dark" | "light";
}

export function ShowcaseBar({ current, tone }: ShowcaseBarProps) {
  const [open, setOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const isDark = tone === "dark";

  const showcases = siteContent.showcases;
  const total = showcases.length;
  const matchedIndex = showcases.findIndex((item) =>
    item.path.includes(`/${current}/`),
  );
  const currentIndex = matchedIndex >= 0 ? matchedIndex : 0;
  const currentItem = showcases[currentIndex];
  const prevItem = showcases[(currentIndex - 1 + total) % total];
  const nextItem = showcases[(currentIndex + 1) % total];

  useEffect(() => {
    if (!open && !notesOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setNotesOpen(false);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        setNotesOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open, notesOpen]);

  const wrapperStyle: CSSProperties = {
    position: "fixed",
    bottom: "1.25rem",
    left: "50%",
    transform: "translateX(-50%)",
    zIndex: 9998,
    maxWidth: "calc(100vw - 2rem)",
    fontFamily:
      'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    fontSize: "0.78rem",
    lineHeight: 1,
    cursor: "auto",
  };

  const pillStyle: CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: "0.2rem",
    padding: "0.35rem 0.45rem",
    borderRadius: "999px",
    border: isDark
      ? "1px solid rgba(255, 255, 255, 0.16)"
      : "1px solid rgba(30, 26, 20, 0.16)",
    background: isDark
      ? "rgba(10, 10, 10, 0.82)"
      : "rgba(247, 245, 240, 0.88)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    boxShadow: isDark
      ? "0 8px 30px rgba(0, 0, 0, 0.45)"
      : "0 8px 30px rgba(30, 26, 20, 0.12)",
    whiteSpace: "nowrap",
  };

  const dividerStyle: CSSProperties = {
    width: "1px",
    height: "1rem",
    margin: "0 0.2rem",
    flexShrink: 0,
    background: isDark
      ? "rgba(255, 255, 255, 0.18)"
      : "rgba(30, 26, 20, 0.16)",
  };

  const controlBaseStyle: CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.35rem",
    padding: "0.45rem 0.65rem",
    borderRadius: "999px",
    border: "none",
    background: "transparent",
    color: isDark ? "rgba(255, 255, 255, 0.88)" : "rgba(30, 26, 20, 0.88)",
    fontFamily: "inherit",
    fontSize: "inherit",
    fontWeight: 500,
    letterSpacing: "0.01em",
    textDecoration: "none",
    cursor: "pointer",
    transition: "background-color 150ms ease, color 150ms ease",
  };

  const stepLinkStyle: CSSProperties = {
    ...controlBaseStyle,
    padding: "0.45rem 0.5rem",
    color: isDark ? "rgba(255, 255, 255, 0.7)" : "rgba(30, 26, 20, 0.7)",
    fontSize: "0.95rem",
    lineHeight: 0.9,
  };

  const triggerStyle: CSSProperties = {
    ...controlBaseStyle,
    background: open
      ? isDark
        ? "rgba(255, 255, 255, 0.14)"
        : "rgba(30, 26, 20, 0.1)"
      : isDark
        ? "rgba(255, 255, 255, 0.08)"
        : "rgba(30, 26, 20, 0.06)",
    fontWeight: 600,
  };

  const countStyle: CSSProperties = {
    fontSize: "0.7rem",
    fontVariantNumeric: "tabular-nums",
    color: isDark ? "rgba(255, 255, 255, 0.52)" : "rgba(30, 26, 20, 0.52)",
  };

  const popoverStyle: CSSProperties = {
    position: "absolute",
    bottom: "calc(100% + 0.5rem)",
    left: "50%",
    transform: "translateX(-50%)",
    minWidth: "240px",
    maxWidth: "calc(100vw - 2rem)",
    maxHeight: "280px",
    overflowY: "auto",
    padding: "0.35rem",
    borderRadius: "14px",
    border: isDark
      ? "1px solid rgba(255, 255, 255, 0.16)"
      : "1px solid rgba(30, 26, 20, 0.16)",
    background: isDark
      ? "rgba(14, 14, 14, 0.94)"
      : "rgba(250, 248, 244, 0.96)",
    backdropFilter: "blur(14px)",
    WebkitBackdropFilter: "blur(14px)",
    boxShadow: isDark
      ? "0 12px 36px rgba(0, 0, 0, 0.55)"
      : "0 12px 36px rgba(30, 26, 20, 0.16)",
    display: "flex",
    flexDirection: "column",
    gap: "0.15rem",
    cursor: "auto",
  };

  const notes = currentItem.notes ?? [];
  const mutedColor = isDark
    ? "rgba(255, 255, 255, 0.58)"
    : "rgba(30, 26, 20, 0.6)";

  const notesPanelStyle: CSSProperties = {
    ...popoverStyle,
    width: "22rem",
    maxHeight: "min(60vh, 26rem)",
    padding: "0.9rem 1rem 1rem",
    gap: "0.75rem",
    whiteSpace: "normal",
    lineHeight: 1.45,
    color: isDark ? "rgba(255, 255, 255, 0.88)" : "rgba(30, 26, 20, 0.88)",
  };

  const demoTagStyle: CSSProperties = {
    ...controlBaseStyle,
    padding: "0.4rem 0.6rem",
    border: isDark
      ? "1px solid rgba(255, 255, 255, 0.22)"
      : "1px solid rgba(30, 26, 20, 0.2)",
    background: notesOpen
      ? isDark
        ? "rgba(255, 255, 255, 0.14)"
        : "rgba(30, 26, 20, 0.1)"
      : "transparent",
    fontSize: "0.68rem",
    fontWeight: 600,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
  };

  return (
    <div ref={wrapperRef} style={wrapperStyle} data-showcase-bar>
      {/* Inline styles cannot express media queries; hide the long label on phones. */}
      <style>{"@media (max-width: 480px) { [data-showcase-bar] .sb-wide { display: none; } }"}</style>

      {notesOpen && (
        <div
          id="showcase-notes"
          role="dialog"
          aria-label={`About ${currentItem.name}`}
          style={notesPanelStyle}
        >
          <div>
            <div style={{ fontSize: "0.95rem", fontWeight: 600 }}>
              {currentItem.name}
            </div>
            <div style={{ marginTop: "0.3rem", fontSize: "0.72rem", color: mutedColor }}>
              {currentItem.stack}
            </div>
          </div>

          <p style={{ margin: 0, fontSize: "0.76rem", color: mutedColor }}>
            This page is a demo. The projects, skills and contact details shown
            in it are fictional and written for the design.
          </p>

          {notes.length > 0 && (
            <dl style={{ margin: 0, display: "grid", gap: "0.65rem" }}>
              {notes.map((note) => (
                <div key={note.title}>
                  <dt style={{ fontSize: "0.74rem", fontWeight: 600 }}>
                    {note.title}
                  </dt>
                  <dd
                    style={{
                      margin: "0.2rem 0 0",
                      fontSize: "0.76rem",
                      color: mutedColor,
                    }}
                  >
                    {note.body}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}

      {open && (
        <div
          role="menu"
          aria-label="All showcases"
          style={popoverStyle}
        >
          {showcases.map((item, idx) => {
            const isActive = idx === currentIndex;
            const itemStyle: CSSProperties = {
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.75rem",
              padding: "0.55rem 0.7rem",
              borderRadius: "9px",
              textDecoration: "none",
              cursor: "pointer",
              color: isActive
                ? isDark
                  ? "#0a0a0a"
                  : "#f7f5f0"
                : isDark
                  ? "rgba(255, 255, 255, 0.86)"
                  : "rgba(30, 26, 20, 0.86)",
              background: isActive
                ? isDark
                  ? "#f5f5f5"
                  : "#1e1a14"
                : "transparent",
              fontWeight: isActive ? 600 : 500,
            };

            const metaStyle: CSSProperties = {
              fontSize: "0.68rem",
              fontVariantNumeric: "tabular-nums",
              color: isActive
                ? isDark
                  ? "rgba(10, 10, 10, 0.62)"
                  : "rgba(247, 245, 240, 0.7)"
                : isDark
                  ? "rgba(255, 255, 255, 0.45)"
                  : "rgba(30, 26, 20, 0.45)",
            };

            return (
              <a
                key={item.path}
                href={item.path}
                role="menuitem"
                aria-current={isActive ? "page" : undefined}
                style={itemStyle}
                onClick={() => setOpen(false)}
              >
                <span>{item.name}</span>
                <span style={metaStyle}>
                  {item.category} · {String(idx + 1).padStart(2, "0")}
                </span>
              </a>
            );
          })}
        </div>
      )}

      <nav aria-label="Showcase navigation" style={pillStyle}>
        <a
          href="/"
          aria-label="Portfolio"
          style={{ ...controlBaseStyle, fontWeight: 600 }}
        >
          <span aria-hidden="true">&larr;</span>
          <span className="sb-wide">Portfolio</span>
        </a>

        <span aria-hidden="true" style={dividerStyle} />

        <a
          href={prevItem.path}
          style={stepLinkStyle}
          aria-label={`Previous showcase: ${prevItem.name}`}
          title={`Previous: ${prevItem.name}`}
        >
          &lsaquo;
        </a>

        <button
          type="button"
          style={triggerStyle}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => {
            setNotesOpen(false);
            setOpen((value) => !value);
          }}
        >
          <span>{currentItem.name}</span>
          <span style={countStyle}>
            {currentIndex + 1}/{total}
          </span>
          <span aria-hidden="true" style={{ fontSize: "0.65rem" }}>
            {open ? "▴" : "▾"}
          </span>
        </button>

        <a
          href={nextItem.path}
          style={stepLinkStyle}
          aria-label={`Next showcase: ${nextItem.name}`}
          title={`Next: ${nextItem.name}`}
        >
          &rsaquo;
        </a>

        <span aria-hidden="true" style={dividerStyle} />

        <button
          type="button"
          style={demoTagStyle}
          aria-label="Demo: about this page"
          aria-haspopup="dialog"
          aria-expanded={notesOpen}
          aria-controls="showcase-notes"
          title="Fictional demo content. Open for build notes."
          onClick={() => {
            setOpen(false);
            setNotesOpen((value) => !value);
          }}
        >
          Demo
        </button>
      </nav>
    </div>
  );
}
