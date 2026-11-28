import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { examBySlug, examPattern, exams } from "@/lib/content";
import { syllabusForExam, syllabusKey, type SyllabusChapter } from "@/lib/syllabus";
import type { SyllabusStatus } from "@/lib/types";
import { syllabusStatusLabel } from "@/utils";
import { useApp } from "@/state/app-store";
import { colors, radius, spacing } from "@/theme";
import { ActionButton, AppHeader, Card, EmptyState, Pill, Screen, SectionTitle, Segmented } from "@/components/ui";

const tabs = ["Syllabus", "Notes", "Packs", "Patterns"] as const;
type LibraryTab = (typeof tabs)[number];
const statuses: SyllabusStatus[] = ["not_started", "learning", "revised", "confident"];

const packs = [
  { title: "Planner guide", file: "01-planner-guide.pdf", detail: "Weekly build, pace and deadline rules." },
  { title: "Exam pattern cards", file: "02-exam-pattern-cards.pdf", detail: "Marking, sections, official and calibrated labels." },
  { title: "Physics formulas", file: "03-physics-formulas.pdf", detail: "Compact formula sheet for revision." },
  { title: "Mathematics formulas", file: "04-mathematics-formulas.pdf", detail: "High-use results and identities." },
  { title: "Chemistry formulas", file: "05-chemistry-formulas.pdf", detail: "Reactions, constants and quick recall." },
  { title: "Biology quick revision", file: "06-biology-quick-revision.pdf", detail: "High-yield lines, diagrams to add yourself." },
  { title: "PYQ-style practice", file: "07-pyq-style-practice.pdf", detail: "Original questions, not actual past papers." },
];

export default function LibraryScreen() {
  const { profile, syllabus, notes, setSyllabusStatus } = useApp();
  const [tab, setTab] = useState<LibraryTab>("Syllabus");
  const { width } = useWindowDimensions();
  const maxWidth = Math.min(width - 32, 720);
  const exam = useMemo(() => (profile ? examBySlug(profile.exam) : undefined) ?? exams[0], [profile]);
  const chapters = useMemo(() => syllabusForExam(exam.slug), [exam.slug]);
  const pattern = useMemo(() => examPattern(exam.slug), [exam.slug]);
  const confident = chapters.filter((chapter) => syllabus[syllabusKey(exam.slug, chapter.subject, chapter.name)] === "confident").length;

  return (
    <Screen>
      <ScrollView contentContainerStyle={[styles.content, { maxWidth }]} showsVerticalScrollIndicator={false}>
        <AppHeader eyebrow="Desk library" title="Everything in one place." subtitle="Track chapters, keep notes, open study packs, and check the paper pattern." />
        <Segmented options={tabs} value={tab} onChange={setTab} />

        {tab === "Syllabus" ? (
          <Card>
            <SectionTitle title={`${exam.short} syllabus`} action={<Pill label={`${confident}/${chapters.length} confident`} tone="lime" />} />
            <Text style={styles.help}>Tap a status to move it: Not started → Learning → Revised → Confident.</Text>
            <View style={styles.chapters}>
              {chapters.map((chapter) => (
                <ChapterRow
                  key={`${chapter.subject}-${chapter.name}`}
                  chapter={chapter}
                  status={syllabus[syllabusKey(exam.slug, chapter.subject, chapter.name)] ?? "not_started"}
                  onCycle={() => {
                    const key = syllabusKey(exam.slug, chapter.subject, chapter.name);
                    const current = syllabus[key] ?? "not_started";
                    setSyllabusStatus(key, statuses[(statuses.indexOf(current) + 1) % statuses.length]);
                  }}
                />
              ))}
            </View>
          </Card>
        ) : null}

        {tab === "Notes" ? (
          <Card>
            <SectionTitle title="Your notes" action={<Pill label={`${notes.length}`} />} />
            {notes.length ? (
              <View style={styles.notes}>
                {notes.slice(0, 12).map((note) => (
                  <View key={note.id} style={styles.note}>
                    <View style={styles.noteTop}>
                      <Text style={styles.noteTitle}>{note.title}</Text>
                      <Pill label={note.subject} tone="violet" />
                    </View>
                    <Text style={styles.noteBody} numberOfLines={3}>{note.body}</Text>
                    <Text style={styles.noteMeta}>{note.chapter || "General"} · {new Date(note.updatedAt).toLocaleDateString("en-IN")}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <EmptyState title="No notes yet" body="Save short recall notes chapter by chapter. Nothing is public." />
            )}
            <ActionButton label="Open notes" icon="create-outline" onPress={() => router.push("/notes")} />
          </Card>
        ) : null}

        {tab === "Packs" ? (
          <Card>
            <SectionTitle title="Study pack PDFs" action={<Pill label="Official / in-house" tone="lime" />} />
            <Text style={styles.help}>These open the PDFs hosted on the PADHLE MITTAR site. Source notes are in the manifest beside the files.</Text>
            <View style={styles.packs}>
              {packs.map((pack, index) => (
                <Pressable
                  key={pack.file}
                  accessibilityRole="button"
                  onPress={() => void Linking.openURL(`https://padhle-bhai-three.vercel.app/downloads/study-packs/${pack.file}`)}
                  style={({ pressed }) => [styles.pack, pressed && styles.packPressed]}
                >
                  <View style={styles.packIndex}>
                    <Text style={styles.packIndexText}>{String(index + 1).padStart(2, "0")}</Text>
                  </View>
                  <View style={styles.packBody}>
                    <Text style={styles.packTitle}>{pack.title}</Text>
                    <Text style={styles.packDetail}>{pack.detail}</Text>
                  </View>
                  <Pill label="PDF" tone="muted" />
                </Pressable>
              ))}
            </View>
          </Card>
        ) : null}

        {tab === "Patterns" ? (
          <>
            <Card tone="lime">
              <SectionTitle title={pattern.headline} action={<Pill label={pattern.confidence} />} />
              <Text style={styles.patternText}>{pattern.formatNote}</Text>
              <View style={styles.patternStats}>
                <View style={styles.patternStat}>
                  <Text style={styles.patternStatValue}>{pattern.totalQuestions}</Text>
                  <Text style={styles.patternStatLabel}>Questions</Text>
                </View>
                <View style={styles.patternStat}>
                  <Text style={styles.patternStatValue}>{pattern.durationMinutes}</Text>
                  <Text style={styles.patternStatLabel}>Minutes</Text>
                </View>
                <View style={styles.patternStat}>
                  <Text style={styles.patternStatValue}>{pattern.marking.correct}</Text>
                  <Text style={styles.patternStatLabel}>Correct</Text>
                </View>
                <View style={styles.patternStat}>
                  <Text style={styles.patternStatValue}>{pattern.marking.wrong}</Text>
                  <Text style={styles.patternStatLabel}>Wrong</Text>
                </View>
              </View>
              <Text style={styles.patternMark}>{pattern.marking.label}</Text>
            </Card>
            <Card>
              <SectionTitle title="Sections" />
              {pattern.sections.map((section) => (
                <View key={section.name} style={styles.section}>
                  <Text style={styles.sectionName}>{section.name}</Text>
                  <Text style={styles.sectionQuestions}>{section.questions}</Text>
                  <Text style={styles.sectionDetail}>{section.detail}</Text>
                </View>
              ))}
              <Text style={styles.label}>Difficulty mix</Text>
              <Text style={styles.help}>{pattern.difficultyBasis}</Text>
              <View style={styles.mix}>
                <Pill label={`Easy ${pattern.difficultyMix.easy}%`} tone="lime" />
                <Pill label={`Medium ${pattern.difficultyMix.medium}%`} tone="tangerine" />
                <Pill label={`Hard ${pattern.difficultyMix.hard}%`} tone="violet" />
              </View>
            </Card>
            <Card>
              <SectionTitle title="Official sources" />
              {pattern.sources.map((source) => (
                <Pressable
                  key={source.url}
                  accessibilityRole="link"
                  onPress={() => void Linking.openURL(source.url)}
                  style={({ pressed }) => [styles.source, pressed && styles.packPressed]}
                >
                  <Text style={styles.sourceLabel}>{source.label}</Text>
                  <Text style={styles.sourceUrl}>{source.url}</Text>
                </Pressable>
              ))}
            </Card>
          </>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

function ChapterRow({ chapter, status, onCycle }: { chapter: SyllabusChapter; status: SyllabusStatus; onCycle: () => void }) {
  return (
    <View style={styles.chapter}>
      <View style={styles.chapterTop}>
        <View style={styles.chapterCopy}>
          <Text style={styles.chapterTitle}>{chapter.name}</Text>
          <Text style={styles.chapterSubject}>{chapter.subject}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={onCycle}
          style={({ pressed }) => [styles.statusPill, pressed && styles.packPressed]}
        >
          <Text style={styles.statusText}>{syllabusStatusLabel[status]}</Text>
        </Pressable>
      </View>
      <Text style={styles.topics} numberOfLines={2}>{chapter.topics.join(" · ")}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    width: "100%",
    alignSelf: "center",
    padding: 20,
    paddingBottom: 32,
    gap: spacing.md,
  },
  help: {
    color: colors.paper3,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  chapters: {
    gap: 8,
  },
  chapter: {
    backgroundColor: colors.ink3,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 6,
  },
  chapterTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },
  chapterCopy: {
    flex: 1,
    gap: 3,
  },
  chapterTitle: {
    color: colors.paper,
    fontSize: 14,
    fontWeight: "800",
  },
  chapterSubject: {
    color: colors.lime,
    fontSize: 10,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  topics: {
    color: colors.paper3,
    fontSize: 11,
    lineHeight: 17,
  },
  statusPill: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.ink4,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  statusText: {
    color: colors.paper2,
    fontSize: 10,
    fontWeight: "800",
  },
  notes: {
    gap: 10,
    marginBottom: spacing.md,
  },
  note: {
    backgroundColor: colors.ink3,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 6,
  },
  noteTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    alignItems: "center",
  },
  noteTitle: {
    color: colors.paper,
    fontSize: 15,
    fontWeight: "800",
    flex: 1,
  },
  noteBody: {
    color: colors.paper2,
    fontSize: 12,
    lineHeight: 18,
  },
  noteMeta: {
    color: colors.paper3,
    fontSize: 10,
    fontWeight: "700",
  },
  packs: {
    gap: 8,
  },
  pack: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.ink3,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  packPressed: {
    opacity: 0.65,
  },
  packIndex: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: colors.ink4,
    alignItems: "center",
    justifyContent: "center",
  },
  packIndexText: {
    color: colors.lime,
    fontSize: 11,
    fontWeight: "900",
  },
  packBody: {
    flex: 1,
    gap: 3,
  },
  packTitle: {
    color: colors.paper,
    fontSize: 14,
    fontWeight: "800",
  },
  packDetail: {
    color: colors.paper3,
    fontSize: 11,
    lineHeight: 16,
  },
  patternText: {
    color: "rgba(11,11,12,0.74)",
    fontSize: 13,
    lineHeight: 19,
  },
  patternStats: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  patternStat: {
    flex: 1,
    gap: 3,
  },
  patternStatValue: {
    color: colors.ink,
    fontSize: 22,
    fontWeight: "900",
  },
  patternStatLabel: {
    color: "rgba(11,11,12,0.7)",
    fontSize: 10,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  patternMark: {
    color: "rgba(11,11,12,0.7)",
    fontSize: 11,
    lineHeight: 17,
    marginTop: spacing.md,
  },
  section: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(242,237,228,0.07)",
    paddingVertical: 10,
    gap: 3,
  },
  sectionName: {
    color: colors.paper,
    fontSize: 14,
    fontWeight: "800",
  },
  sectionQuestions: {
    color: colors.lime,
    fontSize: 11,
    fontWeight: "900",
  },
  sectionDetail: {
    color: colors.paper3,
    fontSize: 11,
    lineHeight: 17,
  },
  label: {
    color: colors.paper2,
    fontSize: 12,
    fontWeight: "700",
    marginTop: spacing.md,
    marginBottom: 8,
  },
  mix: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  source: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(242,237,228,0.07)",
    gap: 3,
  },
  sourceLabel: {
    color: colors.paper,
    fontSize: 13,
    fontWeight: "800",
  },
  sourceUrl: {
    color: colors.ocean,
    fontSize: 10,
    lineHeight: 15,
  },
});
