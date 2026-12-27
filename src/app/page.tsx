import { MotionConfig } from "framer-motion";
import { Network } from "lucide-react";
import { getDataMode, loadAnomalies } from "@/lib/data";
import NetworkBackground from "@/components/NetworkBackground";
import BinomeFinder from "@/components/BinomeFinder";
import AnomaliesSection from "@/components/AnomaliesSection";
import FooterSignature from "@/components/FooterSignature";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const dataMode = getDataMode();
  const anomalies = loadAnomalies();
  const contactEmail = process.env.CONTACT_EMAIL || "jlnoumbioe@gmail.com";
  const contactWhatsApp = process.env.CONTACT_WHATSAPP || "237695134684";

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full overflow-x-hidden">
        <NetworkBackground />

        <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-md flex-col justify-between px-4 pt-10 sm:max-w-lg sm:pt-14">
          <div className="space-y-6">
            <header className="text-center">
              <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-zinc-700/80 bg-[#12141A] px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
                <Network className="h-3.5 w-3.5 text-amber-400" />
                <span>TP Réseaux Locaux · INF341</span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Binôme <span className="text-amber-400">INF341</span>
              </h1>
              <p className="mx-auto mt-2.5 max-w-sm text-sm leading-relaxed text-zinc-400">
                Saisis ton numéro de groupe, ton matricule (ou les deux) pour
                retrouver ton binôme et le contacter sur WhatsApp.
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px] font-medium text-zinc-300">
                <span className="rounded-full border border-zinc-800 bg-[#12141A] px-3 py-1">
                  {anomalies.stats.completePairs} binômes complets
                </span>
                <span className="rounded-full border border-zinc-800 bg-[#12141A] px-3 py-1">
                  {anomalies.stats.totalStudents} étudiants inscrits
                </span>
              </div>
            </header>

            <BinomeFinder dataMode={dataMode} />

            <AnomaliesSection anomalies={anomalies} />
          </div>

          <FooterSignature
            contactEmail={contactEmail}
            contactWhatsApp={contactWhatsApp}
          />
        </main>
      </div>
    </MotionConfig>
  );
}
