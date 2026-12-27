"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ChevronDown,
  GitBranch,
  UserMinus,
  Users,
} from "lucide-react";
import type { AnomaliesData } from "@/lib/types";

type TabKey = "multi" | "incomplete" | "nogroup";

export default function AnomaliesSection({
  anomalies,
}: {
  anomalies: AnomaliesData;
}) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<TabKey>("multi");

  const multiTotal = anomalies.multiGroup.length + anomalies.groupAndNone.length;
  const incompleteTotal = anomalies.incompleteGroups.length;
  const noGroupTotal = anomalies.noGroup.length;
  const grandTotal = multiTotal + incompleteTotal + noGroupTotal;

  return (
    <section
      aria-label="Anomalies de répartition des groupes"
      className="glass-panel overflow-hidden rounded-2xl"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition hover:bg-white/[0.025]"
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10">
            <AlertTriangle className="h-5 w-5 text-amber-400" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-zinc-100">
              Session anomalies
            </h2>
            <p className="truncate text-xs text-zinc-400">
              {grandTotal} cas particuliers relevés sur la plateforme
            </p>
          </div>
        </div>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-zinc-400 transition-transform duration-200 ${
            open ? "rotate-180 text-amber-400" : ""
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="border-t border-zinc-800/90"
          >
            <div className="space-y-4 p-4 sm:p-5">
              <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-zinc-800 bg-[#0D0F14] p-1">
                <button
                  type="button"
                  onClick={() => setTab("multi")}
                  className={`flex flex-col items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-semibold transition ${
                    tab === "multi"
                      ? "border border-amber-500/35 bg-amber-500/15 text-amber-200"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <GitBranch className="h-3.5 w-3.5" />
                  <span>2 groupes ({multiTotal})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab("incomplete")}
                  className={`flex flex-col items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-semibold transition ${
                    tab === "incomplete"
                      ? "border border-amber-500/35 bg-amber-500/15 text-amber-200"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>Incomplet ({incompleteTotal})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab("nogroup")}
                  className={`flex flex-col items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-semibold transition ${
                    tab === "nogroup"
                      ? "border border-amber-500/35 bg-amber-500/15 text-amber-200"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <UserMinus className="h-3.5 w-3.5" />
                  <span>Sans groupe ({noGroupTotal})</span>
                </button>
              </div>

              {tab === "multi" && (
                <div className="space-y-2.5">
                  <p className="text-xs text-zinc-400">
                    Étudiants apparaissant deux fois sur la plateforme INF3412 :
                  </p>
                  {anomalies.multiGroup.map((item) => (
                    <div
                      key={item.name}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-[#0D0F14] px-3.5 py-2.5"
                    >
                      <span className="text-sm font-medium text-zinc-100">
                        {item.name}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {item.groups.map((g) => (
                          <span
                            key={`${item.name}-${g}`}
                            className="rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[11px] text-amber-200"
                          >
                            {g}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                  {anomalies.groupAndNone.length > 0 && (
                    <>
                      <p className="pt-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                        Doublon groupe + sans groupe
                      </p>
                      {anomalies.groupAndNone.map((item) => (
                        <div
                          key={`gn-${item.name}`}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-[#0D0F14] px-3.5 py-2.5"
                        >
                          <span className="text-sm font-medium text-zinc-100">
                            {item.name}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {item.groups.map((g) => (
                              <span
                                key={`${item.name}-${g}`}
                                className="rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-0.5 font-mono text-[11px] text-zinc-200"
                              >
                                {g}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              )}

              {tab === "incomplete" && (
                <div className="space-y-2.5">
                  <p className="text-xs text-zinc-400">
                    Groupes ne comptant pas exactement 2 membres :
                  </p>
                  {anomalies.incompleteGroups.map((g) => (
                    <div
                      key={g.group}
                      className="rounded-xl border border-zinc-700 bg-[#0D0F14] p-3.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-sm font-bold text-amber-300">
                          Groupe {g.group}
                        </span>
                        <span className="rounded-full border border-zinc-700 bg-zinc-900 px-2.5 py-0.5 text-[11px] text-zinc-300">
                          {g.members.length} membre{g.members.length > 1 ? "s" : ""}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm text-zinc-100">
                        {g.members.join(", ")}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {tab === "nogroup" && (
                <div className="space-y-2">
                  <p className="text-xs text-zinc-400">
                    Étudiants inscrits sur la plateforme mais affectés à aucun
                    groupe :
                  </p>
                  <div className="max-h-60 space-y-1.5 overflow-y-auto pr-1">
                    {anomalies.noGroup.map((name) => (
                      <div
                        key={name}
                        className="rounded-lg border border-zinc-800 bg-[#0D0F14] px-3 py-2 text-sm text-zinc-200"
                      >
                        {name}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-[11px] leading-relaxed text-zinc-500">
                Aucun numéro de téléphone, e-mail ni matricule n’est affiché ici.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
