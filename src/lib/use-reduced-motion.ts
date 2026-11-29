"use client";

import { useEffect, useState } from "react";

/**
 * True when the user asked the OS to reduce motion. Used to pause JavaScript and SVG animations,
 * which the global CSS rule in globals.css cannot stop.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reduced;
}
