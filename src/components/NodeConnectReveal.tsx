"use client";

import { motion, useReducedMotion } from "framer-motion";
import { UserRound, Users } from "lucide-react";

interface NodeConnectRevealProps {
  leftLabel: string;
  rightLabel: string | null;
  group: number;
  children: React.ReactNode;
}

export default function NodeConnectReveal({
  leftLabel,
  rightLabel,
  group,
  children,
}: NodeConnectRevealProps) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div>{children}</div>;
  }

  return (
    <div className="space-y-5">
      {/* Animated 2-node handshake */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative flex items-center justify-between gap-2 overflow-hidden rounded-2xl border border-zinc-800 bg-[#0D0F14] px-3 py-4"
      >
        {/* Left Node */}
        <motion.div
          initial={{ x: -24, opacity: 0, scale: 0.85 }}
          animate={{ x: 0, opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="relative z-10 flex min-w-[78px] flex-col items-center gap-1.5"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-zinc-500/70 bg-zinc-800/80">
            <UserRound className="h-5 w-5 text-zinc-100" />
          </div>
          <span className="max-w-[84px] truncate text-[11px] font-medium text-zinc-200">
            {leftLabel}
          </span>
        </motion.div>

        {/* Connecting Link */}
        <div className="relative flex h-8 flex-1 items-center justify-center">
          <div className="absolute inset-x-0 h-[2px] rounded-full bg-zinc-800" />
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.55, delay: 0.25, ease: "easeInOut" }}
            style={{ originX: 0 }}
            className="absolute inset-x-0 h-[2px] rounded-full bg-gradient-to-r from-zinc-400 via-amber-400 to-amber-500"
          />
          <motion.div
            initial={{ left: "0%", opacity: 0 }}
            animate={{ left: ["0%", "96%"], opacity: [0, 1, 1, 0] }}
            transition={{
              duration: 1.05,
              delay: 0.4,
              repeat: Infinity,
              repeatDelay: 0.85,
              ease: "easeInOut",
            }}
            className="absolute -ml-1 h-2.5 w-2.5 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(245,158,11,0.85)]"
          />
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, delay: 0.7 }}
            className="relative z-10 -mt-7 rounded-full border border-amber-500/35 bg-[#181611] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-amber-300"
          >
            {rightLabel ? `G${group} · CONNECTÉ` : `G${group} · 1 MEMBRE`}
          </motion.span>
        </div>

        {/* Right Node */}
        <motion.div
          initial={{ x: 24, opacity: 0, scale: 0.85 }}
          animate={{ x: 0, opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.12, ease: "easeOut" }}
          className="relative z-10 flex min-w-[78px] flex-col items-center gap-1.5"
        >
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-full border ${
              rightLabel
                ? "border-amber-400/60 bg-amber-500/15"
                : "border-zinc-700 bg-zinc-900"
            }`}
          >
            <Users
              className={`h-5 w-5 ${
                rightLabel ? "text-amber-300" : "text-zinc-500"
              }`}
            />
          </div>
          <span className="max-w-[84px] truncate text-[11px] font-medium text-zinc-200">
            {rightLabel || "En attente"}
          </span>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, delay: 0.5, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    </div>
  );
}
