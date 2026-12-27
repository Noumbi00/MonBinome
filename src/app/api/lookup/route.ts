import { NextResponse } from "next/server";
import {
  getDataMode,
  loadStudents,
  PLATFORM_PARTICIPANTS_URL,
} from "@/lib/data";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  getClientIp,
  normalizeGroup,
  normalizeMatricule,
  signWhatsAppToken,
} from "@/lib/security";
import type {
  LookupErrorResponse,
  LookupSuccessResponse,
  PublicMember,
} from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      group?: string | number;
      matricule?: string;
    } | null;

    const rawGroup = body?.group !== undefined ? String(body.group).trim() : "";
    const rawMat =
      typeof body?.matricule === "string" ? body.matricule.trim() : "";

    const group = rawGroup ? normalizeGroup(rawGroup) : null;
    const matricule = rawMat ? normalizeMatricule(rawMat) : "";

    const ip = getClientIp(request);
    const limit = checkRateLimit(ip, matricule);
    if (!limit.allowed) {
      const minutes = Math.max(1, Math.ceil(limit.retryAfterSeconds / 60));
      const payload: LookupErrorResponse = {
        ok: false,
        error: `Trop de tentatives. Patiente environ ${minutes} minute${minutes > 1 ? "s" : ""} avant de réessayer.`,
        retryAfterSeconds: limit.retryAfterSeconds,
      };
      return NextResponse.json(payload, {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": String(limit.retryAfterSeconds),
        },
      });
    }

    if (!rawGroup && !rawMat) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Saisis au moins ton numéro de groupe ou ton matricule pour lancer la recherche.",
        } satisfies LookupErrorResponse,
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (rawGroup && !group) {
      return NextResponse.json(
        {
          ok: false,
          error: "Ce numéro de groupe n'a pas été trouvé ou n'existe pas.",
        } satisfies LookupErrorResponse,
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (rawMat && (matricule.length < 4 || matricule.length > 20)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Ce matricule n'a pas été trouvé ou n'existe pas.",
        } satisfies LookupErrorResponse,
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const students = loadStudents();

    // Case 1: Group ONLY
    if (group && !matricule) {
      const groupMembers = students.filter((s) => s.group === group);
      if (groupMembers.length === 0) {
        return NextResponse.json(
          {
            ok: false,
            error: `Le groupe ${group} n'a pas été trouvé ou n'existe pas.`,
          } satisfies LookupErrorResponse,
          { status: 404, headers: { "Cache-Control": "no-store" } }
        );
      }

      const membersPublic: PublicMember[] = groupMembers.map((m) => {
        const hasPhone = Boolean(m.phone);
        return {
          name: m.name,
          firstName: m.firstName,
          matricule: m.matricule,
          isSelf: false,
          hasPhone,
          email: m.email,
          whatsappToken: hasPhone ? signWhatsAppToken(group, null, m.id) : null,
        };
      });

      return NextResponse.json(
        {
          ok: true,
          mode: "group_only",
          group,
          self: null,
          members: membersPublic,
          platformUrl: PLATFORM_PARTICIPANTS_URL,
          dataMode: getDataMode(),
        } satisfies LookupSuccessResponse,
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    // Case 2: Matricule ONLY
    if (matricule && !group) {
      const selfRecord = students.find(
        (s) =>
          s.matricule !== null && normalizeMatricule(s.matricule) === matricule
      );

      if (!selfRecord) {
        return NextResponse.json(
          {
            ok: false,
            error: "Ce matricule n'a pas été trouvé ou n'existe pas.",
          } satisfies LookupErrorResponse,
          { status: 404, headers: { "Cache-Control": "no-store" } }
        );
      }

      if (selfRecord.group === null) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Ce matricule est inscrit sur la plateforme, mais n'est affecté à aucun groupe pour le moment. Vérifie la session anomalies.",
          } satisfies LookupErrorResponse,
          { status: 404, headers: { "Cache-Control": "no-store" } }
        );
      }

      const foundGroup = selfRecord.group;
      const partnerRecords = students.filter(
        (s) => s.group === foundGroup && s.id !== selfRecord.id
      );

      const selfPublic: PublicMember = {
        name: selfRecord.name,
        firstName: selfRecord.firstName,
        matricule: selfRecord.matricule,
        isSelf: true,
        hasPhone: Boolean(selfRecord.phone),
        email: null,
        whatsappToken: null,
      };

      const partnersPublic: PublicMember[] = partnerRecords.map((p) => {
        const hasPhone = Boolean(p.phone);
        return {
          name: p.name,
          firstName: p.firstName,
          matricule: p.matricule,
          isSelf: false,
          hasPhone,
          email: p.email,
          whatsappToken: hasPhone
            ? signWhatsAppToken(foundGroup, matricule, p.id)
            : null,
        };
      });

      return NextResponse.json(
        {
          ok: true,
          mode: "matricule",
          group: foundGroup,
          self: selfPublic,
          members: partnersPublic,
          platformUrl: PLATFORM_PARTICIPANTS_URL,
          dataMode: getDataMode(),
        } satisfies LookupSuccessResponse,
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    // Case 3: BOTH Group and Matricule
    if (group && matricule) {
      const groupExists = students.some((s) => s.group === group);
      if (!groupExists) {
        return NextResponse.json(
          {
            ok: false,
            error: `Le groupe ${group} n'a pas été trouvé ou n'existe pas.`,
          } satisfies LookupErrorResponse,
          { status: 404, headers: { "Cache-Control": "no-store" } }
        );
      }

      const matRecord = students.find(
        (s) =>
          s.matricule !== null && normalizeMatricule(s.matricule) === matricule
      );
      if (!matRecord) {
        return NextResponse.json(
          {
            ok: false,
            error: "Ce matricule n'a pas été trouvé ou n'existe pas.",
          } satisfies LookupErrorResponse,
          { status: 404, headers: { "Cache-Control": "no-store" } }
        );
      }

      const selfRecord = students.find(
        (s) =>
          s.group === group &&
          s.matricule !== null &&
          normalizeMatricule(s.matricule) === matricule
      );
      if (!selfRecord) {
        return NextResponse.json(
          {
            ok: false,
            error: `Ce matricule ne correspond pas au groupe ${group}. Vérifie tes informations.`,
          } satisfies LookupErrorResponse,
          { status: 404, headers: { "Cache-Control": "no-store" } }
        );
      }

      const partnerRecords = students.filter(
        (s) => s.group === group && s.id !== selfRecord.id
      );

      const selfPublic: PublicMember = {
        name: selfRecord.name,
        firstName: selfRecord.firstName,
        matricule: selfRecord.matricule,
        isSelf: true,
        hasPhone: Boolean(selfRecord.phone),
        email: null,
        whatsappToken: null,
      };

      const partnersPublic: PublicMember[] = partnerRecords.map((p) => {
        const hasPhone = Boolean(p.phone);
        return {
          name: p.name,
          firstName: p.firstName,
          matricule: p.matricule,
          isSelf: false,
          hasPhone,
          email: p.email,
          whatsappToken: hasPhone
            ? signWhatsAppToken(group, matricule, p.id)
            : null,
        };
      });

      return NextResponse.json(
        {
          ok: true,
          mode: "both",
          group,
          self: selfPublic,
          members: partnersPublic,
          platformUrl: PLATFORM_PARTICIPANTS_URL,
          dataMode: getDataMode(),
        } satisfies LookupSuccessResponse,
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      {
        ok: false,
        error: "Vérifie tes informations et réessaie.",
      } satisfies LookupErrorResponse,
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Impossible de vérifier tes informations pour le moment. Réessaie dans un instant.",
      } satisfies LookupErrorResponse,
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
