import type { MobileSnapshot } from "@/state/app-store";
import { getSupabase } from "@/lib/supabase";

type AppKey = "web" | "desktop" | "mobile";

export type MobileEnvelope = {
  schema: "padhle-v2";
  meta: Partial<Record<AppKey, number>>;
  web?: unknown;
  desktop?: unknown;
  mobile?: MobileSnapshot;
};

type MobileCloudRecord = {
  envelope: MobileEnvelope;
  updatedAt: string | null;
};

function timestamp(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function normalizeEnvelope(progress: unknown, updatedAt: string | null): MobileEnvelope {
  if (isRecord(progress) && progress.schema === "padhle-v2") {
    const value = progress as unknown as MobileEnvelope;
    return {
      schema: "padhle-v2",
      meta: isRecord(value.meta) ? value.meta as Partial<Record<AppKey, number>> : {},
      web: value.web,
      desktop: value.desktop,
      mobile: value.mobile,
    };
  }
  const parsed = updatedAt ? Date.parse(updatedAt) : NaN;
  return {
    schema: "padhle-v2",
    meta: { mobile: Number.isFinite(parsed) ? parsed : 0 },
    web: progress,
  };
}

export function isMobileSnapshot(value: unknown): value is MobileSnapshot {
  if (!isRecord(value)) return false;
  return (
    (value.profile === null || (isRecord(value.profile) && typeof value.profile.name === "string" && typeof value.profile.exam === "string")) &&
    (value.planner === null || (isRecord(value.planner) && Array.isArray(value.planner.days))) &&
    isRecord(value.syllabus) &&
    isRecord(value.attempts) &&
    Array.isArray(value.mistakes) &&
    isRecord(value.mistakeFixes) &&
    Array.isArray(value.answerLog) &&
    Array.isArray(value.notes) &&
    Array.isArray(value.mockResults) &&
    typeof value.xp === "number" &&
    typeof value.streak === "number" &&
    typeof value.bestStreak === "number" &&
    typeof value.updatedAt === "number"
  );
}

async function getMobileCloudProgress(userId: string): Promise<MobileCloudRecord | null> {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Cloud sync is not configured.");
  const { data, error } = await supabase
    .from("profiles")
    .select("progress, updated_at")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const updatedAt = typeof data.updated_at === "string" ? data.updated_at : null;
  return { envelope: normalizeEnvelope(data.progress, updatedAt), updatedAt };
}

export async function pushMobileProgress(userId: string, snapshot: MobileSnapshot, envelope?: MobileEnvelope) {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Cloud sync is not configured.");
  const current = envelope ?? (await getMobileCloudProgress(userId))?.envelope;
  const stamp = Date.now();
  const nextEnvelope: MobileEnvelope = {
    ...(current ?? {}),
    schema: "padhle-v2",
    meta: { ...(current?.meta ?? {}), mobile: stamp },
    mobile: { ...snapshot, updatedAt: stamp },
  };
  const { error } = await supabase.from("profiles").upsert({
    id: userId,
    display_name: snapshot.profile?.name ?? "Bhai",
    class: snapshot.profile?.klass ?? null,
    target_exam: snapshot.profile?.exam ?? "jee-main",
    prep_level: snapshot.profile?.level ?? null,
    progress: nextEnvelope,
    updated_at: new Date(stamp).toISOString(),
  });
  if (error) throw new Error(error.message);
}

export async function reconcileMobileProgress(userId: string, local: MobileSnapshot, localUpdatedAt: number) {
  const cloud = await getMobileCloudProgress(userId);
  const remote = cloud?.envelope.mobile;
  if (!cloud || !isMobileSnapshot(remote)) {
    await pushMobileProgress(userId, local, cloud?.envelope);
    return { action: "pushed-local" as const };
  }

  const parsed = cloud.updatedAt ? Date.parse(cloud.updatedAt) : NaN;
  const fallback = Number.isFinite(parsed) ? parsed : 0;
  const cloudUpdatedAt = timestamp(cloud.envelope.meta.mobile) || fallback;
  if (localUpdatedAt > cloudUpdatedAt) {
    await pushMobileProgress(userId, local, cloud.envelope);
    return { action: "pushed-local" as const };
  }

  return { action: "restored-cloud" as const, snapshot: remote };
}
