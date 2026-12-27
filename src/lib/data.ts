import fs from "fs";
import path from "path";
import type { AnomaliesData, StudentRecord } from "./types";

export const PLATFORM_PARTICIPANTS_URL =
  "https://learning.deptinfo-fsuy1.com/user/index.php?id=11";

export function getDataMode(): "mock" | "real" {
  const envMode = process.env.DATA_MODE?.toLowerCase();
  if (envMode === "mock") return "mock";
  const privatePath = path.join(
    process.cwd(),
    "data",
    "private",
    "students.json"
  );
  if (envMode === "real" && fs.existsSync(privatePath)) return "real";
  if (fs.existsSync(privatePath)) return "real";
  return "mock";
}

export function loadStudents(): StudentRecord[] {
  const mode = getDataMode();
  const relPath =
    mode === "real"
      ? ["data", "private", "students.json"]
      : ["data", "mock", "students.mock.json"];
  const fullPath = path.join(process.cwd(), ...relPath);
  const raw = fs.readFileSync(fullPath, "utf8");
  return JSON.parse(raw) as StudentRecord[];
}

export function loadAnomalies(): AnomaliesData {
  const mode = getDataMode();
  const relPath =
    mode === "real"
      ? ["data", "private", "anomalies.json"]
      : ["data", "mock", "anomalies.mock.json"];
  const fullPath = path.join(process.cwd(), ...relPath);
  const raw = fs.readFileSync(fullPath, "utf8");
  return JSON.parse(raw) as AnomaliesData;
}
