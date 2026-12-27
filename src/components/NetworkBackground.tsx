"use client";

import { useEffect, useRef } from "react";

interface ConstellationNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  pulse: number;
  accent: boolean;
}

export default function NetworkBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let isMobile = false;
    let spacing = 32;
    let time = 0;
    let scrollY = window.scrollY || 0;
    let targetScrollY = scrollY;
    let nodes: ConstellationNode[] = [];

    const pointer = {
      x: -9999,
      y: -9999,
      tx: -9999,
      ty: -9999,
      active: false,
    };

    const initNodes = () => {
      const count = 28;
      nodes = Array.from({ length: count }, (_, idx) => {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.48 + Math.random() * 0.42;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: Math.random() * 1.4 + 2.0,
          pulse: Math.random() * Math.PI * 2,
          accent: idx % 3 === 0,
        };
      });
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const prevMobile = isMobile;
      width = window.innerWidth;
      height = window.innerHeight;
      isMobile = width < 640;
      spacing = 32;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (isMobile && (nodes.length === 0 || !prevMobile)) {
        initNodes();
      }
    };

    // Desktop: Interactive Dot Matrix (wave + cursor glow + scroll parallax)
    const drawDotMatrix = (animate: boolean) => {
      const influenceRadius = 155;
      const offsetY = (scrollY * 0.25) % spacing;
      const cols = Math.ceil(width / spacing) + 2;
      const rows = Math.ceil(height / spacing) + 2;

      for (let row = -1; row < rows; row++) {
        const baseY = row * spacing - offsetY;
        for (let col = -1; col < cols; col++) {
          const baseX = col * spacing;
          const wave = animate
            ? Math.sin(col * 0.38 + row * 0.28 + time + scrollY * 0.004)
            : 0;
          let x = baseX;
          let y = baseY + wave * 2.2;
          let radius = 1.25 + (wave * 0.5 + 0.5) * 0.55;
          let alpha = 0.16 + (wave * 0.5 + 0.5) * 0.14;
          let amberMix = 0;

          if (pointer.active && animate) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < influenceRadius && dist > 0.001) {
              const force = 1 - dist / influenceRadius;
              const eased = force * force;
              x += (dx / dist) * eased * 14;
              y += (dy / dist) * eased * 14;
              radius += eased * 2.0;
              alpha = Math.min(0.92, alpha + eased * 0.62);
              amberMix = eased;
            }
          }

          if (amberMix > 0.04) {
            const r = Math.round(212 + (229 - 212) * amberMix);
            const g = Math.round(212 + (169 - 212) * amberMix);
            const b = Math.round(216 + (59 - 216) * amberMix);
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
          } else {
            ctx.fillStyle = `rgba(212, 212, 216, ${alpha.toFixed(3)})`;
          }

          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    // Mobile: Crisp, lively Constellation / Connected Nodes
    const drawMobileConstellation = (animate: boolean) => {
      const maxDist = 140;
      const touchRadius = 125;

      if (animate) {
        for (const n of nodes) {
          n.x += n.vx;
          n.y += n.vy;
          n.pulse += 0.04;

          if (n.x < -12) n.x = width + 12;
          if (n.x > width + 12) n.x = -12;
          if (n.y < -12) n.y = height + 12;
          if (n.y > height + 12) n.y = -12;
        }
      }

      // Draw connecting constellation lines
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);

          if (dist < maxDist) {
            const strength = 1 - dist / maxDist;
            const alpha = Math.pow(strength, 1.15) * 0.52;
            ctx.strokeStyle =
              a.accent || b.accent
                ? `rgba(229, 169, 59, ${alpha.toFixed(3)})`
                : `rgba(212, 212, 216, ${(alpha * 0.85).toFixed(3)})`;
            ctx.lineWidth = 0.75 + strength * 0.65;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        // Connect nearby nodes to user's finger when touching/dragging
        if (pointer.active && animate) {
          const n = nodes[i];
          const distP = Math.hypot(n.x - pointer.x, n.y - pointer.y);
          if (distP < touchRadius) {
            const alpha = (1 - distP / touchRadius) * 0.7;
            ctx.strokeStyle = `rgba(229, 169, 59, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      // Draw glowing constellation nodes
      for (const n of nodes) {
        const pulseGlow = 0.7 + Math.sin(n.pulse) * 0.25;
        const r = n.r + Math.sin(n.pulse) * 0.35;

        if (n.accent) {
          ctx.fillStyle = `rgba(229, 169, 59, ${(pulseGlow * 0.22).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(n.x, n.y, r * 2.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(245, 189, 78, ${pulseGlow.toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(228, 228, 231, ${(pulseGlow * 0.92).toFixed(3)})`;
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const draw = (animate: boolean) => {
      ctx.clearRect(0, 0, width, height);

      if (animate) {
        time += 0.022;
        scrollY += (targetScrollY - scrollY) * 0.08;
        pointer.x += (pointer.tx - pointer.x) * 0.16;
        pointer.y += (pointer.ty - pointer.y) * 0.16;
      }

      if (isMobile) {
        drawMobileConstellation(animate);
      } else {
        drawDotMatrix(animate);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onScroll = () => {
      targetScrollY = window.scrollY || 0;
    };

    resize();
    if (isMobile && nodes.length === 0) initNodes();
    draw(false);

    if (!prefersReduced) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerdown", onPointerMove, { passive: true });
      window.addEventListener("pointerup", onPointerLeave, { passive: true });
      window.addEventListener("pointerleave", onPointerLeave, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });

      const loop = () => {
        draw(true);
        rafId = window.requestAnimationFrame(loop);
      };
      rafId = window.requestAnimationFrame(loop);
    }

    window.addEventListener("resize", resize);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerMove);
      window.removeEventListener("pointerup", onPointerLeave);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 opacity-90"
      aria-hidden="true"
    />
  );
}
