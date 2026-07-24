"use client";

import { useEffect, useRef, useState } from "react";

export function useIsMobile(breakpoint = 860) {
  const [isMobile, setIsMobile] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const check = () => setIsMobile(el.clientWidth < breakpoint);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [breakpoint]);

  return { isMobile, containerRef };
}
