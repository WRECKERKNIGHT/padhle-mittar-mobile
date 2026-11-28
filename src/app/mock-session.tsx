import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { examBySlug, examPattern, exams } from "@/lib/content";
import { buildMockQuestions } from "@/lib/practice-engine";
import type { MockSubjectScore, Question } from "@/lib/types";
import { useApp } from "@/state/app-store";
import { colors, radius, spacing } from "@/theme";
import { ActionButton, Card, Pill, ProgressTrack, Screen, SectionTitle } from "@/components/ui";

export default function MockSessionScreen() {
  const params = useLocalSearchParams<{ exam?: string; count?: string }>();
  const { recordAnswer, recordMock } = useApp();
  const examSlug = Array.isArray(params.exam) ? params.exam[0] : params.exam;
  const countParam = Array.isArray(params.count) ? params.count[0] : params.count;
  const exam = examBySlug(examSlug ?? "") ?? exams[0];
  const pattern = useMemo(() => examPattern(exam.slug), [exam.slug]);
  const questions = useMemo<Question[]>(
    () => buildMockQuestions(Math.max(4, Math.min(30, Number(countParam) || 12)), undefined, {
      exam: exam.slug,
      mix: pattern.difficultyMix,
    }),
    [exam.slug, countParam, pattern],
  );
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [seconds, setSeconds] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (submitted) return;
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, [submitted]);

  if (!questions.length) {
    return (
      <Screen style={styles.center}>
        <Card>
          <Text style={styles.empty}>No questions are available for this mock yet. Try another exam.</Text>
          <ActionButton label="Back" icon="arrow-back" onPress={() => router.back()} />
        </Card>
      </Screen>
    );
  }

  const attempted = Object.keys(answers).length;
  const correct = questions.filter((question, index) => answers[index] === question.answer).length;
  const wrong = attempted - correct;
  const skipped = questions.length - attempted;
  const score = correct * pattern.marking.correct + wrong * pattern.marking.wrong + skipped * pattern.marking.skipped;
  const maxScore = questions.length * pattern.marking.correct;
  const timeLeft = Math.max(0, pattern.durationMinutes * 60 - seconds);

  const submit = () => {
    Alert.alert("Submit this mock?", `${attempted} attempted, ${skipped} skipped. The score cannot be changed after this.`, [
      { text: "Keep working", style: "cancel" },
      {
        text: "Submit",
        onPress: () => {
          questions.forEach((question, index) => {
            const selected = answers[index];
            if (selected === undefined) return;
            recordAnswer(question, selected === question.answer, "mock");
          });
          const bySubject = new Map<string, MockSubjectScore>();
          questions.forEach((question, index) => {
            const entry = bySubject.get(question.subject) ?? { subject: question.subject, attempted: 0, correct: 0, wrong: 0, skipped: 0 };
            const selected = answers[index];
            if (selected === undefined) entry.skipped += 1;
            else if (selected === question.answer) entry.correct += 1;
            else entry.wrong += 1;
            if (selected !== undefined) entry.attempted += 1;
            bySubject.set(question.subject, entry);
          });
          recordMock({
            id: `mock-${Date.now().toString(36)}`,
            takenAt: new Date().toISOString(),
            label: `${exam.short} · ${questions.length} questions`,
            durationSec: seconds,
            total: questions.length,
            attempted,
            correct,
            wrong,
            skipped,
            score: Number(score.toFixed(2)),
            maxScore,
            subjectBreakdown: [...bySubject.values()],
          });
          setSubmitted(true);
        },
      },
    ]);
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Card tone="lime">
          <SectionTitle title={submitted ? "Mock result" : `${exam.short} timed mock`} action={<Pill label={pattern.confidence} />} />
          <View style={styles.mockTop}>
            <View>
              <Text style={styles.bigValue}>{submitted ? score.toFixed(2) : formatTime(timeLeft)}</Text>
              <Text style={styles.bigLabel}>{submitted ? `score / ${maxScore}` : "time left"}</Text>
            </View>
            <View style={styles.mockMeta}>
              <Pill label={`${attempted}/${questions.length} attempted`} tone={submitted ? "lime" : "muted"} />
              <Text style={styles.marking}>{pattern.marking.label}</Text>
            </View>
          </View>
        </Card>

        {submitted ? (
          <>
            <Card>
              <SectionTitle title="Scorecard" />
              <View style={styles.scoreGrid}>
                <ScoreTile label="Correct" value={correct} color={colors.success} />
                <ScoreTile label="Wrong" value={wrong} color={colors.danger} />
                <ScoreTile label="Skipped" value={skipped} color={colors.paper3} />
              </View>
              <Text style={styles.calm}>This is one timed set, not a rank. Use it to decide what to study next.</Text>
              <ActionButton label="Back to desk" icon="home-outline" onPress={() => router.back()} />
            </Card>
            <Card>
              <SectionTitle title="Review" />
              {questions.map((question, index) => {
                const selected = answers[index];
                const isCorrect = selected === question.answer;
                return (
                  <View key={question.id} style={styles.review}>
                    <View style={styles.reviewTop}>
                      <Pill label={`Q${index + 1}`} tone={isCorrect ? "lime" : selected === undefined ? "muted" : "tangerine"} />
                      <Text style={styles.reviewTopic}>{question.subject} · {question.topic}</Text>
                    </View>
                    <Text style={styles.reviewPrompt}>{question.prompt}</Text>
                    <Text style={[styles.reviewAnswer, isCorrect && styles.reviewAnswerGood]}>
                      Correct: {String.fromCharCode(65 + question.answer)} · {question.options[question.answer]}
                    </Text>
                    {!isCorrect && selected !== undefined ? (
                      <Text style={styles.reviewWrong}>You chose: {String.fromCharCode(65 + selected)}</Text>
                    ) : null}
                  </View>
                );
              })}
            </Card>
          </>
        ) : (
          <>
            <Card>
              <SectionTitle title="Answer sheet" action={<Pill label={`${attempted} answered`} />} />
              <ProgressTrack value={(attempted / questions.length) * 100} />
              <View style={styles.sheet}>
                {questions.map((question, index) => (
                  <Pressable
                    key={question.id}
                    accessibilityRole="button"
                    onPress={() => setAnswers((current) => ({ ...current, [index]: (question.answer + 1) % question.options.length }))}
                    style={({ pressed }) => [
                      styles.sheetCell,
                      answers[index] !== undefined && styles.sheetCellAnswered,
                      pressed && styles.sheetCellPressed,
                    ]}
                  >
                    <Text style={[styles.sheetText, answers[index] !== undefined && styles.sheetTextAnswered]}>{index + 1}</Text>
                  </Pressable>
                ))}
              </View>
              <Text style={styles.sheetHelp}>Tap a number to cycle an answer. You can change it until you submit.</Text>
            </Card>

            <Card>
              <SectionTitle title="Questions" />
              {questions.map((question, index) => (
                <View key={question.id} style={styles.question}>
                  <View style={styles.questionTop}>
                    <Pill label={`Q${index + 1}`} tone={answers[index] === undefined ? "muted" : "lime"} />
                    <Text style={styles.questionMeta}>{question.subject} · {question.difficulty}</Text>
                  </View>
                  <Text style={styles.questionPrompt}>{question.prompt}</Text>
                  <View style={styles.options}>
                    {question.options.map((option, optionIndex) => (
                      <Pressable
                        key={`${question.id}-${optionIndex}`}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: answers[index] === optionIndex }}
                        onPress={() => setAnswers((current) => ({ ...current, [index]: optionIndex }))}
                        style={({ pressed }) => [
                          styles.option,
                          answers[index] === optionIndex && styles.optionSelected,
                          pressed && styles.optionPressed,
                        ]}
                      >
                        <Text style={[styles.optionText, answers[index] === optionIndex && styles.optionTextSelected]}>
                          {String.fromCharCode(65 + optionIndex)}. {option}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              ))}
            </Card>

            <ActionButton label="Submit mock" icon="checkmark-circle" onPress={submit} />
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

function ScoreTile({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={styles.scoreTile}>
      <Text style={[styles.scoreValue, { color }]}>{value}</Text>
      <Text style={styles.scoreLabel}>{label}</Text>
    </View>
  );
}

function formatTime(value: number) {
  const minutes = Math.floor(value / 60);
  const seconds = value % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

const styles = StyleSheet.create({
  center: {
    justifyContent: "center",
    padding: 20,
  },
  empty: {
    color: colors.paper2,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: spacing.md,
  },
  content: {
    padding: 20,
    paddingBottom: 32,
    gap: spacing.md,
  },
  mockTop: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  bigValue: {
    color: colors.ink,
    fontSize: 44,
    fontWeight: "900",
  },
  bigLabel: {
    color: "rgba(11,11,12,0.68)",
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  mockMeta: {
    alignItems: "flex-end",
    gap: 6,
    maxWidth: 180,
  },
  marking: {
    color: "rgba(11,11,12,0.7)",
    fontSize: 10,
    lineHeight: 15,
    textAlign: "right",
  },
  scoreGrid: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  scoreTile: {
    flex: 1,
    backgroundColor: colors.ink3,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 4,
  },
  scoreValue: {
    fontSize: 26,
    fontWeight: "900",
  },
  scoreLabel: {
    color: colors.paper3,
    fontSize: 10,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  calm: {
    color: colors.paper2,
    fontSize: 12,
    lineHeight: 18,
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  review: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(242,237,228,0.07)",
    paddingVertical: 12,
    gap: 7,
  },
  reviewTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  reviewTopic: {
    color: colors.paper3,
    fontSize: 11,
    fontWeight: "700",
  },
  reviewPrompt: {
    color: colors.paper,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "700",
  },
  reviewAnswer: {
    color: colors.paper2,
    fontSize: 11,
    lineHeight: 17,
  },
  reviewAnswerGood: {
    color: colors.success,
  },
  reviewWrong: {
    color: colors.tangerine,
    fontSize: 11,
  },
  sheet: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: spacing.md,
  },
  sheetCell: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.ink3,
    borderWidth: 1,
    borderColor: colors.ink4,
    alignItems: "center",
    justifyContent: "center",
  },
  sheetCellAnswered: {
    backgroundColor: colors.lime,
    borderColor: colors.lime,
  },
  sheetCellPressed: {
    opacity: 0.7,
  },
  sheetText: {
    color: colors.paper2,
    fontSize: 12,
    fontWeight: "800",
  },
  sheetTextAnswered: {
    color: colors.ink,
  },
  sheetHelp: {
    color: colors.paper3,
    fontSize: 11,
    lineHeight: 17,
    marginTop: spacing.md,
  },
  question: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(242,237,228,0.07)",
    paddingVertical: spacing.md,
    gap: 10,
  },
  questionTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  questionMeta: {
    color: colors.paper3,
    fontSize: 11,
    fontWeight: "700",
  },
  questionPrompt: {
    color: colors.paper,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: "700",
  },
  options: {
    gap: 8,
  },
  option: {
    backgroundColor: colors.ink3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.ink4,
    padding: 12,
  },
  optionSelected: {
    borderColor: colors.lime,
    backgroundColor: "rgba(215,255,62,0.10)",
  },
  optionPressed: {
    opacity: 0.7,
  },
  optionText: {
    color: colors.paper2,
    fontSize: 12,
    lineHeight: 18,
  },
  optionTextSelected: {
    color: colors.paper,
    fontWeight: "700",
  },
});
