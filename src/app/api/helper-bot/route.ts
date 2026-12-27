import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const candidates = [
    path.join(process.cwd(), "data", "public", "Live chatbot.json"),
    path.join(process.cwd(), "public", "Live chatbot.json"),
    path.join(process.cwd(), "public", "helper-bot.json"),
  ];

  for (const file of candidates) {
    if (fs.existsSync(file)) {
      const buf = fs.readFileSync(file);
      return new NextResponse(buf, {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "public, max-age=86400",
        },
      });
    }
  }

  return NextResponse.json({ error: "Not found" }, { status: 404 });
}
