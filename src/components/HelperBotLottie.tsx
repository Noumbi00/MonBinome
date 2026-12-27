"use client";

import { useEffect, useRef } from "react";

export default function HelperBotLottie({
  className = "h-28 w-28",
}: {
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let anim: { destroy: () => void } | null = null;
    let cancelled = false;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    import("lottie-web").then((lottieModule) => {
      if (cancelled || !containerRef.current) return;
      const lottie = lottieModule.default ?? lottieModule;
      anim = lottie.loadAnimation({
        container: containerRef.current,
        renderer: "svg",
        loop: !prefersReduced,
        autoplay: !prefersReduced,
        path: "/api/helper-bot",
      });
    });

    return () => {
      cancelled = true;
      anim?.destroy();
    };
  }, []);

  return <div ref={containerRef} className={className} aria-hidden="true" />;
}
