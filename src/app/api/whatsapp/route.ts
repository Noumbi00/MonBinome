import { NextResponse } from "next/server";
import { loadStudents } from "@/lib/data";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  digitsOnlyPhone,
  getClientIp,
  normalizeMatricule,
  verifyWhatsAppToken,
} from "@/lib/security";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token") || "";

  const verified = verifyWhatsAppToken(token);
  const ip = getClientIp(request);
  const limit = checkRateLimit(ip, verified?.m ?? "");

  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Trop de tentatives. Réessaie plus tard." },
      { status: 429, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!verified) {
    return NextResponse.json(
      { ok: false, error: "Lien expiré ou invalide. Relance la recherche." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const students = loadStudents();
  const targetRecord = students.find(
    (s) => s.group === verified.g && s.id === verified.p
  );

  if (!targetRecord || !targetRecord.phone) {
    return NextResponse.json(
      { ok: false, error: "Impossible d'ouvrir WhatsApp pour cet étudiant." },
      { status: 404, headers: { "Cache-Control": "no-store" } }
    );
  }

  let message = `Salut ${targetRecord.firstName}, je te contacte concernant le TP d'INF341 (groupe ${verified.g}). On s'organise ?`;

  if (verified.m) {
    const selfRecord = students.find(
      (s) =>
        s.group === verified.g &&
        s.matricule !== null &&
        normalizeMatricule(s.matricule) === verified.m
    );
    if (!selfRecord) {
      return NextResponse.json(
        { ok: false, error: "Lien expiré ou invalide. Relance la recherche." },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }
    message = `Salut ${targetRecord.firstName}, c'est ${selfRecord.firstName}, ton binôme pour le TP d'INF341 (groupe ${verified.g}). On s'organise ?`;
  }

  const phoneDigits = digitsOnlyPhone(targetRecord.phone);
  if (phoneDigits.length < 10) {
    return NextResponse.json(
      { ok: false, error: "Numéro indisponible pour cet étudiant." },
      { status: 404, headers: { "Cache-Control": "no-store" } }
    );
  }

  const waUrl = `https://wa.me/${phoneDigits}?text=${encodeURIComponent(message)}`;

  return NextResponse.redirect(waUrl, {
    status: 302,
    headers: { "Cache-Control": "no-store" },
  });
}
