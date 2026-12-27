"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Mail, MessageCircle, ShieldAlert, X } from "lucide-react";
import HelperBotLottie from "./HelperBotLottie";

export default function FooterSignature({
  contactEmail,
  contactWhatsApp,
}: {
  contactEmail: string;
  contactWhatsApp: string;
}) {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <footer className="mt-8 space-y-5 pb-10 text-center">
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-[#12141A] px-4 py-2 text-xs font-medium text-zinc-300 transition hover:border-amber-500/40 hover:text-amber-200"
        >
          <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
          <span>Retirer ou corriger mes informations</span>
        </button>

        {/* Clean signature: By Noumbi Joël + joel.jpg + Contacter sur WhatsApp */}
        <div className="mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-3 rounded-full border border-zinc-700/80 bg-[#12141A] py-2 pl-2.5 pr-3 shadow-[0_14px_34px_-16px_rgba(0,0,0,0.85)]">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full ring-2 ring-amber-500/55 ring-offset-2 ring-offset-[#12141A]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/api/photo?v=2"
              alt="Noumbi Joël"
              className="h-full w-full object-cover object-center"
            />
          </div>
          <p className="text-base font-bold tracking-tight text-white">
            By Noumbi Joël
          </p>
          {contactWhatsApp && (
            <a
              href={`https://wa.me/${contactWhatsApp.replace(/\D/g, "")}?text=${encodeURIComponent(
                "Salut Joël, je te contacte depuis Binôme INF341. Merci pour l'outil !"
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3.5 py-2 text-xs font-bold text-zinc-950 transition hover:brightness-105 active:scale-[0.98]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Contacter sur WhatsApp</span>
            </a>
          )}
        </div>
      </footer>

      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center"
            onClick={() => setModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel w-full max-w-md rounded-2xl p-5 sm:p-6"
              role="dialog"
              aria-modal="true"
              aria-labelledby="remove-info-title"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <HelperBotLottie className="-ml-1 -mt-1 h-16 w-16 shrink-0" />
                  <div>
                    <h3
                      id="remove-info-title"
                      className="text-base font-bold text-white"
                    >
                      Retirer ou corriger mes informations
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                      Si ton numéro, ton matricule ou ton groupe est erroné — ou si
                      tu souhaites être retiré de l’outil — contacte directement
                      Noumbi Joël.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Fermer"
                  className="rounded-full p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 space-y-2.5">
                {contactWhatsApp && (
                  <a
                    href={`https://wa.me/${contactWhatsApp.replace(/\D/g, "")}?text=${encodeURIComponent(
                      "Salut Joël, je souhaite corriger ou retirer mes informations sur Binôme INF341."
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-bold text-zinc-950 transition hover:brightness-105"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Écrire sur WhatsApp</span>
                  </a>
                )}

                <a
                  href={`mailto:${contactEmail}?subject=${encodeURIComponent(
                    "Binôme INF341 — Demande de correction / retrait"
                  )}`}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-sm font-semibold text-amber-200 transition hover:bg-amber-500/20"
                >
                  <Mail className="h-4 w-4" />
                  <span>{contactEmail}</span>
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
