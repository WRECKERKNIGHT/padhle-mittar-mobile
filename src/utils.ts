import type { PlanKind, SyllabusStatus } from "@/lib/types";
import { colors } from "@/theme";

export function daysUntil(target: string, now = new Date()) {
  if (!target || target === "Later") return null;
  const parts = target.split("-").map(Number);
  if (parts.length !== 3 || parts.some((part) => Number.isNaN(part))) return null;
  const exam = new Date(parts[0], parts[1] - 1, parts[2]);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, Math.round((exam.getTime() - today.getTime()) / 86_400_000));
}

export function formatExamDate(target: string) {
  const value = daysUntil(target);
  if (value === null) return "Date will be announced";
  const parts = target.split("-").map(Number);
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function percent(value: number, total: number) {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

export const planKindLabel: Record<PlanKind, string> = {
  learn: "Concept",
  revise: "Revise",
  practice: "PYQ practice",
  mock: "Timed mock",
  lecture: "Lecture",
  notes: "Note",
  focus: "Recall",
  rest: "Recovery",
  battle: "Battle",
};

export function planKindColor(kind: PlanKind) {
  switch (kind) {
    case "mock":
      return colors.tangerine;
    case "practice":
    case "battle":
      return colors.lime;
    case "lecture":
    case "learn":
      return colors.ocean;
    case "revise":
    case "notes":
    case "focus":
      return colors.violet;
    default:
      return colors.paper3;
  }
}

export const syllabusStatusLabel: Record<SyllabusStatus, string> = {
  not_started: "Not started",
  learning: "Learning",
  revised: "Revised",
  confident: "Confident",
};

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
