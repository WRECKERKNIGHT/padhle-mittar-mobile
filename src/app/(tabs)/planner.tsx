import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { examBySlug } from "@/lib/content";
import { generatePlan, planDone, plannerSetupFrom, preserveCompletedBlocks } from "@/lib/planner";
import type { PlanBlock, SyllabusStatus } from "@/lib/types";
import { syllabusKey } from "@/lib/syllabus";
import { planKindColor, planKindLabel, syllabusStatusLabel } from "@/utils";
import { useApp } from "@/state/app-store";
import { colors, radius, spacing } from "@/theme";
import { ActionButton, AppHeader, Card, EmptyState, Pill, ProgressTrack, Screen, SectionTitle } from "@/components/ui";

const statuses: SyllabusStatus[] = ["not_started", "learning", "revised", "confident"];

export default function PlannerScreen() {
  const { profile, planner, syllabus, setPlanner, togglePlanBlock, setSyllabusStatus } = useApp();
  const [dayIndex, setDayIndex] = useState(0);
  const [minutes, setMinutes] = useState(() => String(planner?.minutesPerDay ?? 60));
  const [days, setDays] = useState(() => planner?.daysPerWeek ?? 6);
  const [lectureHeavy, setLectureHeavy] = useState(() => planner?.lectureHeavy ?? true);
  const [instruction, setInstruction] = useState(() => planner?.intent ?? "");

  const exam = profile ? examBySlug(profile.exam) : undefined;
  const day = planner?.days[Math.min(dayIndex, Math.max(0, planner.days.length - 1))];
  const overall = planner ? planDone(planner) : { done: 0, total: 0, percent: 0 };

  const rebuild = () => {
    if (!profile || !planner) return;
    const setup = plannerSetupFrom(planner, profile.level);
    const next = generatePlan(
      profile,
      {
        ...setup,
        minutesPerDay: Math.max(25, Number(minutes) || 60),
        daysPerWeek: days,
        lectureHeavy,
      },
      { instruction, now: new Date() },
    );
    setPlanner(preserveCompletedBlocks(next, planner));
    setDayIndex(0);
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AppHeader
          eyebrow="Sequence, not pressure"
          title="Your plan."
          subtitle={planner ? `${planner.pace ?? "foundation"} pace · ${planner.daysLeft ?? "—"} days left · ${exam?.short ?? "Exam"}` : "Set a plan that fits your real week."}
        />

        {!planner || !profile ? (
          <Card>
            <EmptyState
              title="No plan yet"
              body="Open the start screen and tell us your exam, level and study time."
            />
          </Card>
        ) : (
          <>
            <Card>
              <SectionTitle title="This week" action={<Pill label={`${overall.percent}% done`} tone="lime" />} />
              <ProgressTrack value={overall.percent} />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dayStrip}>
                {planner.days.map((item, index) => {
                  const done = item.blocks.filter((block) => block.done).length;
                  const active = index === dayIndex;
                  return (
                    <Pressable
                      key={item.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      onPress={() => setDayIndex(index)}
                      style={({ pressed }) => [styles.dayChip, active && styles.dayChipActive, pressed && styles.dayChipPressed]}
                    >
                      <Text style={[styles.dayChipText, active && styles.dayChipTextActive]}>{item.label}</Text>
                      <Text style={[styles.dayChipCount, active && styles.dayChipCountActive]}>{done}/{item.blocks.length}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
              {day ? (
                <View style={styles.blocks}>
                  {day.blocks.map((block) => (
                    <PlanBlockRow key={block.id} block={block} onToggle={() => togglePlanBlock(day.id, block.id)} />
                  ))}
                </View>
              ) : null}
            </Card>

            <Card>
              <SectionTitle title="Rebuild the week" action={<Pill label="Keeps finished blocks" tone="violet" />} />
              <View style={styles.row}>
                <Text style={styles.label}>Minutes/day</Text>
                <TextInput
                  value={minutes}
                  onChangeText={setMinutes}
                  keyboardType="number-pad"
                  style={styles.input}
                  accessibilityLabel="Minutes per day"
                />
              </View>
              <View style={styles.chips}>
                {[4, 5, 6, 7].map((item) => (
                  <Pressable
                    key={item}
                    accessibilityRole="button"
                    accessibilityState={{ selected: days === item }}
                    onPress={() => setDays(item)}
                    style={({ pressed }) => [styles.chip, days === item && styles.chipActive, pressed && styles.chipPressed]}
                  >
                    <Text style={[styles.chipText, days === item && styles.chipTextActive]}>{item} days</Text>
                  </Pressable>
                ))}
              </View>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: lectureHeavy }}
                onPress={() => setLectureHeavy((value) => !value)}
                style={styles.checkRow}
              >
                <View style={[styles.checkBox, lectureHeavy && styles.checkBoxActive]}>
                  {lectureHeavy ? <Text style={styles.checkMark}>✓</Text> : null}
                </View>
                <Text style={styles.checkLabel}>Lecture-heavy week</Text>
              </Pressable>
              <Text style={styles.label}>Special instruction</Text>
              <TextInput
                value={instruction}
                onChangeText={setInstruction}
                multiline
                numberOfLines={3}
                placeholder="Example: Monday light, more PYQ for Chemistry"
                placeholderTextColor={colors.paper3}
                style={[styles.input, styles.multiline]}
                accessibilityLabel="Special instruction"
              />
              <ActionButton label="Rebuild plan" icon="refresh-outline" onPress={rebuild} compact />
            </Card>

            <Card>
              <SectionTitle title="Chapter roadmap" action={<Pill label={`${planner.roadmap?.length ?? 0} steps`} />} />
              {planner.roadmap?.length ? (
                <View style={styles.roadmap}>
                  {planner.roadmap.map((step) => {
                    const key = syllabusKey(profile.exam, step.subject, step.chapter);
                    const status = syllabus[key] ?? step.status ?? "not_started";
                    return (
                      <View key={step.id} style={styles.step}>
                        <View style={styles.stepTop}>
                          <Text style={styles.stepOrder}>{String(step.order).padStart(2, "0")}</Text>
                          <View style={styles.stepCopy}>
                            <Text style={styles.stepTitle}>{step.chapter}</Text>
                            <Text style={styles.stepMeta}>{step.subject} · {step.stage} · {step.minutes} min</Text>
                          </View>
                        </View>
                        <Text style={styles.stepReason}>{step.reason}</Text>
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => {
                            const next = statuses[(statuses.indexOf(status) + 1) % statuses.length];
                            setSyllabusStatus(key, next);
                          }}
                          style={({ pressed }) => [styles.statusPill, pressed && styles.chipPressed]}
                        >
                          <Text style={styles.statusText}>{syllabusStatusLabel[status]}</Text>
                        </Pressable>
                      </View>
                    );
                  })}
                </View>
              ) : (
                <Text style={styles.emptyText}>No chapter roadmap is attached to this plan yet.</Text>
              )}
            </Card>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

function PlanBlockRow({ block, onToggle }: { block: PlanBlock; onToggle: () => void }) {
  const color = planKindColor(block.kind);
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: block.done }}
      onPress={onToggle}
      style={({ pressed }) => [styles.block, pressed && styles.chipPressed]}
    >
      <View style={[styles.blockMark, { borderColor: color }, block.done && { backgroundColor: color }]}>
        {block.done ? <Text style={styles.checkMark}>✓</Text> : null}
      </View>
      <View style={styles.blockBody}>
        <Text style={[styles.blockTitle, block.done && styles.blockDone]}>{block.title}</Text>
        <View style={styles.blockMeta}>
          <Pill label={planKindLabel[block.kind]} />
          <Text style={styles.blockMinutes}>{block.minutes} min</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: 32,
    gap: spacing.md,
  },
  dayStrip: {
    marginTop: spacing.md,
  },
  dayChip: {
    minWidth: 86,
    padding: 12,
    marginRight: 8,
    borderRadius: radius.md,
    backgroundColor: colors.ink3,
    borderWidth: 1,
    borderColor: colors.ink4,
    gap: 4,
  },
  dayChipActive: {
    backgroundColor: colors.lime,
    borderColor: colors.lime,
  },
  dayChipPressed: {
    opacity: 0.7,
  },
  dayChipText: {
    color: colors.paper,
    fontSize: 13,
    fontWeight: "800",
  },
  dayChipTextActive: {
    color: colors.ink,
  },
  dayChipCount: {
    color: colors.paper3,
    fontSize: 11,
    fontWeight: "700",
  },
  dayChipCountActive: {
    color: "rgba(11,11,12,0.7)",
  },
  blocks: {
    gap: 8,
    marginTop: spacing.md,
  },
  block: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(242,237,228,0.07)",
  },
  blockMark: {
    width: 22,
    height: 22,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  checkMark: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: "900",
  },
  blockBody: {
    flex: 1,
    gap: 7,
  },
  blockTitle: {
    color: colors.paper,
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 21,
  },
  blockDone: {
    color: colors.paper3,
    textDecorationLine: "line-through",
  },
  blockMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  blockMinutes: {
    color: colors.paper3,
    fontSize: 12,
    fontWeight: "700",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  label: {
    color: colors.paper2,
    fontSize: 12,
    fontWeight: "700",
    marginTop: spacing.md,
    marginBottom: 8,
  },
  input: {
    minHeight: 44,
    borderRadius: radius.md,
    backgroundColor: colors.ink3,
    borderWidth: 1,
    borderColor: colors.ink4,
    color: colors.paper,
    paddingHorizontal: spacing.md,
    fontSize: 15,
  },
  multiline: {
    minHeight: 78,
    paddingTop: 12,
    textAlignVertical: "top",
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.ink4,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
    backgroundColor: colors.ink3,
  },
  chipActive: {
    backgroundColor: colors.lime,
    borderColor: colors.lime,
  },
  chipPressed: {
    opacity: 0.7,
  },
  chipText: {
    color: colors.paper2,
    fontSize: 13,
    fontWeight: "700",
  },
  chipTextActive: {
    color: colors.ink,
    fontWeight: "900",
  },
  checkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: spacing.md,
  },
  checkBox: {
    width: 22,
    height: 22,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.paper3,
    alignItems: "center",
    justifyContent: "center",
  },
  checkBoxActive: {
    backgroundColor: colors.lime,
    borderColor: colors.lime,
  },
  checkLabel: {
    color: colors.paper2,
    fontSize: 14,
    fontWeight: "700",
  },
  roadmap: {
    gap: 10,
    marginTop: spacing.sm,
  },
  step: {
    backgroundColor: colors.ink3,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 8,
  },
  stepTop: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  stepOrder: {
    color: colors.lime,
    fontSize: 13,
    fontWeight: "900",
    width: 24,
  },
  stepCopy: {
    flex: 1,
    gap: 4,
  },
  stepTitle: {
    color: colors.paper,
    fontSize: 15,
    fontWeight: "800",
  },
  stepMeta: {
    color: colors.paper3,
    fontSize: 11,
    fontWeight: "700",
  },
  stepReason: {
    color: colors.paper2,
    fontSize: 12,
    lineHeight: 18,
  },
  statusPill: {
    alignSelf: "flex-start",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.ink4,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  statusText: {
    color: colors.paper2,
    fontSize: 11,
    fontWeight: "800",
  },
  emptyText: {
    color: colors.paper3,
    fontSize: 13,
    lineHeight: 19,
  },
});
