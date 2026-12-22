import { useSyncExternalStore } from "react";

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
export const COARSE_POINTER_QUERY = "(hover: none), (pointer: coarse)";

function getMediaQueryList(query: string): MediaQueryList | null {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return null;
  }
  return window.matchMedia(query);
}

export function matchesMedia(query: string): boolean {
  return getMediaQueryList(query)?.matches ?? false;
}

/** Calls `onChange` whenever the query flips. Returns an unsubscribe function. */
export function onMediaChange(query: string, onChange: () => void): () => void {
  const list = getMediaQueryList(query);
  if (!list) {
    return () => {};
  }
  list.addEventListener("change", onChange);
  return () => list.removeEventListener("change", onChange);
}

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => onMediaChange(query, onChange),
    () => matchesMedia(query),
    () => false,
  );
}

export function usePrefersReducedMotion(): boolean {
  return useMediaQuery(REDUCED_MOTION_QUERY);
}

/**
 * Tracks the pointer across mouse, pen and touch.
 *
 * Touch needs its own listeners: once the browser starts scrolling it cancels
 * the pointer stream, but passive touchmove keeps reporting the finger.
 * `onLeave` fires when the finger lifts so effects can relax.
 */
export function trackPointer(
  onMove: (x: number, y: number) => void,
  onLeave: () => void,
): () => void {
  const handlePointer = (event: PointerEvent) => {
    onMove(event.clientX, event.clientY);
  };

  const handleTouch = (event: TouchEvent) => {
    const touch = event.touches[0];
    if (touch) {
      onMove(touch.clientX, touch.clientY);
    }
  };

  const handleTouchEnd = (event: TouchEvent) => {
    if (event.touches.length === 0) {
      onLeave();
    }
  };

  const passive: AddEventListenerOptions = { passive: true };
  window.addEventListener("pointermove", handlePointer, passive);
  window.addEventListener("pointerdown", handlePointer, passive);
  window.addEventListener("touchstart", handleTouch, passive);
  window.addEventListener("touchmove", handleTouch, passive);
  window.addEventListener("touchend", handleTouchEnd, passive);
  window.addEventListener("touchcancel", handleTouchEnd, passive);

  return () => {
    window.removeEventListener("pointermove", handlePointer);
    window.removeEventListener("pointerdown", handlePointer);
    window.removeEventListener("touchstart", handleTouch);
    window.removeEventListener("touchmove", handleTouch);
    window.removeEventListener("touchend", handleTouchEnd);
    window.removeEventListener("touchcancel", handleTouchEnd);
  };
}
