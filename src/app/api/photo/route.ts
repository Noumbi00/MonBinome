import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const candidates = [
    path.join(process.cwd(), "public", "joel.jpg"),
    path.join(process.cwd(), "joel.jpg"),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      const buf = fs.readFileSync(candidate);
      return new NextResponse(buf, {
        status: 200,
        headers: {
          "Content-Type": "image/jpeg",
          "Cache-Control": "no-cache, must-revalidate",
        },
      });
    }
  }

  return new NextResponse("Not found", { status: 404 });
}
