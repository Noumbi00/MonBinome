import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const candidates: Array<{ file: string; mime: string }> = [
    { file: path.join(process.cwd(), "icon.jpg"), mime: "image/jpeg" },
    { file: path.join(process.cwd(), "icon.png"), mime: "image/png" },
    { file: path.join(process.cwd(), "icon.svg"), mime: "image/svg+xml" },
    { file: path.join(process.cwd(), "public", "icon.jpg"), mime: "image/jpeg" },
    { file: path.join(process.cwd(), "public", "icon.png"), mime: "image/png" },
  ];

  for (const { file, mime } of candidates) {
    if (fs.existsSync(file)) {
      const buf = fs.readFileSync(file);
      return new NextResponse(buf, {
        status: 200,
        headers: {
          "Content-Type": mime,
          "Cache-Control": "public, max-age=3600, must-revalidate",
        },
      });
    }
  }

  return new NextResponse("Not found", { status: 404 });
}
