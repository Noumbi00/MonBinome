"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ExternalLink,
  Hash,
  Loader2,
  Mail,
  MessageCircle,
  RotateCcw,
  Search,
  ShieldCheck,
  UserCheck,
  UserX,
} from "lucide-react";
import NodeConnectReveal from "./NodeConnectReveal";
import type {
  LookupErrorResponse,
  LookupSuccessResponse,
  PublicMember,
} from "@/lib/types";

function MemberContactActions({
  member,
  group,
  platformUrl,
  selfFirstName,
}: {
  member: PublicMember;
  group: number;
  platformUrl: string;
  selfFirstName: string | null;
}) {
  const mailSubject = `TP INF341 — Groupe ${group}`;
  const mailBody = selfFirstName
    ? `Bonjour ${member.firstName},\n\nJe suis ${selfFirstName}, ton binôme pour le TP d'INF341 (Groupe ${group}), à remettre au plus tard le 2 janvier. Peux-tu me partager ton numéro WhatsApp actuel pour qu'on commence à travailler ?\n\nMerci !`
    : `Bonjour ${member.firstName},\n\nJe te contacte au sujet du TP d'INF341 (Groupe ${group}), à remettre au plus tard le 2 janvier. Peux-tu me partager ton numéro WhatsApp actuel pour qu'on puisse se coordonner ?\n\nMerci !`;
  const mailtoHref = member.email
    ? `mailto:${member.email}?subject=${encodeURIComponent(
        mailSubject
      )}&body=${encodeURIComponent(mailBody)}`
    : null;

  if (member.hasPhone && member.whatsappToken) {
    return (
      <div className="mt-4 space-y-2">
        <a
          href={`/api/whatsapp?token=${encodeURIComponent(member.whatsappToken)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-bold text-zinc-950 transition hover:brightness-105 active:scale-[0.99]"
        >
          <MessageCircle className="h-4 w-4" />
          <span>Contacter sur WhatsApp</span>
        </a>
        {mailtoHref && (
          <a
            href={mailtoHref}
            title={member.email ?? undefined}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-700/80 bg-[#0D0F14] px-4 py-2.5 text-xs font-medium text-zinc-300 transition hover:border-amber-500/40 hover:text-white active:scale-[0.99]"
          >
            <Mail className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span>Numéro inactif ? Contacter par e-mail</span>
          </a>
        )}
      </div>
    );
  }

  if (mailtoHref && member.email) {
    return (
      <div className="mt-4 space-y-2 rounded-xl border border-zinc-700/80 bg-[#0D0F14] p-3">
        <p className="text-xs leading-relaxed text-zinc-300">
          Nous n’avons pas son numéro. Voici son e-mail :
        </p>
        <a
          href={mailtoHref}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-200 transition hover:bg-amber-500/20"
        >
          <Mail className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{member.email}</span>
        </a>
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-2 rounded-xl border border-zinc-800 bg-[#0D0F14] p-3">
      <p className="text-xs leading-relaxed text-zinc-400">
        Numéro de téléphone non disponible et aucun e-mail renseigné. Tu peux le
        rechercher sur la plateforme éducative.
      </p>
      <a
        href={platformUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:border-amber-500/40 hover:text-white"
      >
        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
        <span>Chercher sur la plateforme INF341</span>
      </a>
    </div>
  );
}

export default function BinomeFinder({
  dataMode,
}: {
  dataMode: "mock" | "real";
}) {
  const [group, setGroup] = useState("");
  const [matricule, setMatricule] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LookupSuccessResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);

    const g = group.trim();
    const m = matricule.trim();
    if (!g && !m) {
      setError(
        "Entre au moins ton numéro de groupe ou ton matricule pour rechercher."
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ group: g, matricule: m }),
      });

      const data = (await res.json()) as
        | LookupSuccessResponse
        | LookupErrorResponse;

      if (!res.ok || !data.ok) {
        setError(
          !data.ok && data.error
            ? data.error
            : "Aucune correspondance trouvée pour ces informations."
        );
        return;
      }

      setResult(data);
    } catch {
      setError(
        "Impossible de contacter le serveur. Vérifie ta connexion et réessaie."
      );
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setResult(null);
    setError(null);
  };

  const leftNodeLabel =
    result?.mode === "group_only"
      ? result.members[0]?.firstName ?? "Membre 1"
      : result?.self?.firstName ?? "Toi";

  const rightNodeLabel =
    result?.mode === "group_only"
      ? result.members[1]?.firstName ?? null
      : result?.members[0]?.firstName ?? null;

  return (
    <div className="glass-panel rounded-2xl p-5 sm:p-7">
      {dataMode === "mock" && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
          <span>
            Mode test : essaie{" "}
            <strong className="font-mono text-amber-100">G1</strong>,{" "}
            <strong className="font-mono text-amber-100">24G0001</strong> ou{" "}
            <strong className="font-mono text-amber-100">G2 / 24G0003</strong>.
          </span>
        </div>
      )}

      <AnimatePresence mode="wait">
        {!result ? (
          <motion.form
            key="search-form"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            onSubmit={handleSubmit}
            className="space-y-4"
            noValidate
          >
            <div>
              <label
                htmlFor="group"
                className="mb-1.5 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-zinc-300"
              >
                <span>Numéro de groupe</span>
                <span className="font-normal normal-case tracking-normal text-zinc-500">
                  optionnel si matricule saisi
                </span>
              </label>
              <div className="relative">
                <Hash className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  id="group"
                  name="group"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="off"
                  placeholder="Ex : 42"
                  value={group}
                  onChange={(e) => setGroup(e.target.value)}
                  className="glass-input w-full rounded-xl py-3.5 pl-10 pr-4 font-mono text-base text-zinc-100 placeholder:text-zinc-500"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-widest text-zinc-500">
              <div className="h-px flex-1 bg-zinc-800" />
              <span>et / ou</span>
              <div className="h-px flex-1 bg-zinc-800" />
            </div>

            <div>
              <label
                htmlFor="matricule"
                className="mb-1.5 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-zinc-300"
              >
                <span>Matricule</span>
                <span className="font-normal normal-case tracking-normal text-zinc-500">
                  optionnel si groupe saisi
                </span>
              </label>
              <div className="relative">
                <ShieldCheck className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  id="matricule"
                  name="matricule"
                  type="text"
                  autoComplete="off"
                  autoCapitalize="characters"
                  placeholder="Ex : 24G2727"
                  value={matricule}
                  onChange={(e) => setMatricule(e.target.value)}
                  className="glass-input w-full rounded-xl py-3.5 pl-10 pr-4 font-mono text-base uppercase tracking-wide text-zinc-100 placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-zinc-500"
                />
              </div>
              <p className="mt-1.5 text-[11px] text-zinc-500">
                La casse et les espaces sont ignorés automatiquement.
              </p>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 py-3 text-sm text-red-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3.5 text-sm font-bold text-zinc-950 transition hover:bg-amber-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-65"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Recherche en cours…</span>
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  <span>Afficher le groupe</span>
                </>
              )}
            </button>

            <p className="pt-0.5 text-center text-[11px] leading-relaxed text-zinc-500">
              Les numéros restent masqués : le bouton WhatsApp passe par le
              serveur avant la redirection.
            </p>
          </motion.form>
        ) : (
          <motion.div
            key="search-result"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-5"
          >
            <NodeConnectReveal
              leftLabel={leftNodeLabel}
              rightLabel={rightNodeLabel}
              group={result.group}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-3 py-1 font-mono text-xs font-semibold text-amber-200">
                    Groupe {result.group}
                  </span>
                  <button
                    type="button"
                    onClick={reset}
                    className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1 text-xs font-medium text-zinc-300 transition hover:border-amber-500/50 hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Nouvelle recherche
                  </button>
                </div>

                {/* If user searched with matricule, show "Toi" card */}
                {result.self && (
                  <div className="rounded-xl border border-zinc-800 bg-[#0D0F14] p-4">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                      <UserCheck className="h-3.5 w-3.5 text-amber-400" />
                      <span>Toi</span>
                    </div>
                    <p className="mt-1 text-base font-semibold text-white">
                      {result.self.name}
                    </p>
                    {result.self.matricule && (
                      <p className="mt-0.5 font-mono text-xs text-zinc-400">
                        Matricule : {result.self.matricule}
                      </p>
                    )}
                  </div>
                )}

                {/* Members / Partner */}
                {result.members.length === 0 ? (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">
                    <div className="flex items-center gap-2 font-semibold text-amber-300">
                      <UserX className="h-4 w-4" />
                      <span>Aucun binôme enregistré dans ce groupe</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-amber-100/85">
                      Tu apparais seul dans le groupe {result.group} sur la
                      plateforme. Consulte la session{" "}
                      <strong>Anomalies</strong> ci-dessous pour vérifier.
                    </p>
                  </div>
                ) : (
                  result.members.map((member, idx) => (
                    <div
                      key={`${member.name}-${idx}`}
                      className="rounded-xl border border-zinc-700/80 bg-[#181B22] p-4"
                    >
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                        {result.mode === "group_only"
                          ? `Membre ${idx + 1}`
                          : "Ton binôme"}
                      </p>
                      <p className="mt-1 text-lg font-bold text-white">
                        {member.name}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-zinc-400">
                        Matricule :{" "}
                        {member.matricule ?? "Non renseigné dans la liste"}
                      </p>

                      <MemberContactActions
                        member={member}
                        group={result.group}
                        platformUrl={result.platformUrl}
                        selfFirstName={result.self?.firstName ?? null}
                      />
                    </div>
                  ))
                )}
              </div>
            </NodeConnectReveal>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
