import { publishedQuestions, questionsForExamDifficulty } from "./question-bank";
import type { AttemptStat, Difficulty, Question } from "./types";

export type PracticeMode = "daily" | "quick" | "mistakes" | "weak";

const reviewIntervals = [0, 1, 3, 7, 14, 30];

function daysSince(timestamp: number) {
  if (!timestamp) return Number.POSITIVE_INFINITY;
  return (Date.now() - timestamp) / 86_400_000;
}

export function isDueForReview(attempt: AttemptStat | undefined) {
  if (!attempt) return true;
  const interval = reviewIntervals[Math.min(attempt.streak, reviewIntervals.length - 1)];
  return daysSince(attempt.lastAt) >= interval;
}

function accuracyOf(attempt: AttemptStat | undefined) {
  if (!attempt || attempt.tries === 0) return null;
  return attempt.correct / attempt.tries;
}

function subjectMistakeCounts(mistakes: readonly string[]) {
  return mistakes.reduce<Record<string, number>>((acc, id) => {
    const question = publishedQuestions.find((item) => item.id === id);
    if (question) acc[question.subject] = (acc[question.subject] ?? 0) + 1;
    return acc;
  }, {});
}

function difficultyBias(targetPercentile?: string) {
  switch (targetPercentile) {
    case "top-1":
      return { easy: 0.55, medium: 1, hard: 1.8 };
    case "top-5":
      return { easy: 0.75, medium: 1.1, hard: 1.5 };
    case "top-10":
      return { easy: 1, medium: 1.1, hard: 1.1 };
    case "top-20":
      return { easy: 1.25, medium: 1, hard: 0.8 };
    case "improve":
      return { easy: 1.2, medium: 1, hard: 0.9 };
    default:
      return { easy: 1, medium: 1, hard: 1 };
  }
}

function weightFor(
  question: Question,
  input: {
    mistakes: readonly string[];
    attempts: Record<string, AttemptStat>;
    subjectCounts: Record<string, number>;
    bias: ReturnType<typeof difficultyBias>;
  },
) {
  const attempt = input.attempts[question.id];
  let weight = input.bias[question.difficulty];

  if (input.mistakes.includes(question.id)) weight += 12;
  if (!attempt) weight += 2;
  if (attempt && !attempt.lastCorrect) weight += 6;
  if (isDueForReview(attempt)) weight += 3;

  const accuracy = accuracyOf(attempt);
  if (accuracy !== null) {
    if (accuracy < 0.5) weight += 4;
    else if (accuracy < 0.75) weight += 1.5;
  }

  weight += Math.min(4, (input.subjectCounts[question.subject] ?? 0) * 0.8);
  weight += Math.random() * 1.5;
  return weight;
}

function pickWithoutReplacement(
  pool: Question[],
  count: number,
  weightOf: (question: Question) => number,
) {
  const remaining = [...pool];
  const picked: Question[] = [];

  while (remaining.length > 0 && picked.length < count) {
    const weights = remaining.map(weightOf);
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    let target = Math.random() * total;
    let chosen = remaining.length - 1;
    for (let index = 0; index < remaining.length; index += 1) {
      target -= weights[index];
      if (target <= 0) {
        chosen = index;
        break;
      }
    }
    picked.push(remaining[chosen]);
    remaining.splice(chosen, 1);
  }

  return picked;
}

export function buildSession(input: {
  mode: PracticeMode;
  count?: number;
  mistakes?: readonly string[];
  attempts?: Record<string, AttemptStat>;
  exam?: string;
  subject?: string | "All";
  chapter?: string;
  difficulty?: Difficulty | "All";
  pyqOnly?: boolean;
  targetPercentile?: string;
}) {
  const count = input.count ?? 6;
  const mistakes = input.mistakes ?? [];
  const attempts = input.attempts ?? {};
  const subjectCounts = subjectMistakeCounts(mistakes);
  const bias = difficultyBias(input.targetPercentile);
  const examPool = input.exam
    ? questionsForExamDifficulty(input.exam, input.difficulty ?? "All")
    : input.difficulty && input.difficulty !== "All"
      ? publishedQuestions.filter((question) => question.difficulty === input.difficulty)
      : [...publishedQuestions];
  const difficultyPool = examPool;
  const pyqPool = input.pyqOnly
    ? difficultyPool.filter((question) => question.source === "pyq-style" || question.pyqYear)
    : difficultyPool;
  const bySubject =
    input.subject && input.subject !== "All"
      ? pyqPool.filter((question) => question.subject === input.subject)
      : pyqPool;
  const chapterPool = input.chapter
    ? bySubject.filter(
        (question) =>
          question.topic.toLowerCase().includes(input.chapter!.toLowerCase()) ||
          input.chapter!.toLowerCase().includes(question.topic.toLowerCase()),
      )
    : bySubject;
  const pool = chapterPool.length > 0 ? chapterPool : bySubject;

  if (input.mode === "mistakes") {
    const mistakePool = pool.filter((question) => mistakes.includes(question.id));
    if (mistakePool.length === 0) return [];
    return pickWithoutReplacement(mistakePool, count, (question) =>
      weightFor(question, { mistakes, attempts, subjectCounts, bias }),
    );
  }

  if (input.mode === "weak") {
    const weakPool = pool.filter((question) => {
      const attempt = attempts[question.id];
      return mistakes.includes(question.id) || (attempt && accuracyOf(attempt) !== null && accuracyOf(attempt)! < 0.8);
    });
    const source = weakPool.length >= 3 ? weakPool : pool;
    return pickWithoutReplacement(source, count, (question) =>
      weightFor(question, { mistakes, attempts, subjectCounts, bias }),
    );
  }

  if (input.mode === "quick") {
    return pickWithoutReplacement(pool, Math.min(count, 5), (question) =>
      weightFor(question, { mistakes, attempts, subjectCounts, bias }),
    );
  }

  return pickWithoutReplacement(pool, count, (question) =>
    weightFor(question, { mistakes, attempts, subjectCounts, bias }),
  );
}

export type MockBuildOptions = {
  exam?: string;
  difficulty?: Difficulty | "All";
  pyqOnly?: boolean;
  mix?: Record<Difficulty, number>;
};

function mockPool(subjects?: readonly string[], options?: MockBuildOptions) {
  const examPool = options?.exam
    ? questionsForExamDifficulty(options.exam, options.difficulty ?? "All")
    : options?.difficulty && options.difficulty !== "All"
      ? publishedQuestions.filter((question) => question.difficulty === options.difficulty)
      : [...publishedQuestions];
  const sourcePool = options?.pyqOnly
    ? examPool.filter((question) => question.source === "pyq-style" || question.pyqYear)
    : examPool;
  return subjects?.length
    ? sourcePool.filter((question) => subjects.includes(question.subject))
    : sourcePool;
}

function shuffled<T>(items: readonly T[]) {
  return [...items].sort(() => Math.random() - 0.5);
}

function difficultyQuotas(count: number, mix: Record<Difficulty, number>) {
  const total = Math.max(1, mix.easy + mix.medium + mix.hard);
  const hard = Math.round((count * mix.hard) / total);
  const medium = Math.round((count * mix.medium) / total);
  return {
    hard,
    medium,
    easy: Math.max(0, count - hard - medium),
  };
}

export function buildMockQuestions(count: number, subjects?: readonly string[], options?: MockBuildOptions) {
  const pool = mockPool(subjects, options);
  if (count <= 0 || pool.length === 0) return [];
  const mixed = shuffled(pool);
  const useMix = options?.mix && (!options.difficulty || options.difficulty === "All");
  if (!useMix) return mixed.slice(0, Math.min(count, mixed.length));

  const quotas = difficultyQuotas(Math.min(count, mixed.length), options.mix!);
  const picked: Question[] = [];
  const used = new Set<string>();
  const take = (difficulty: Difficulty, amount: number) => {
    if (amount <= 0) return;
    const candidates = mixed.filter(
      (question) => question.difficulty === difficulty && !used.has(question.id),
    );
    candidates.slice(0, amount).forEach((question) => {
      picked.push(question);
      used.add(question.id);
    });
  };

  take("hard", quotas.hard);
  take("medium", quotas.medium);
  take("easy", quotas.easy);

  mixed.forEach((question) => {
    if (picked.length >= count) return;
    if (used.has(question.id)) return;
    picked.push(question);
    used.add(question.id);
  });
  return picked.slice(0, count);
}

export function mockQuestionCount(subjects?: readonly string[], options?: MockBuildOptions) {
  return mockPool(subjects, options).length;
}

export function sessionReason(question: Question, mistakes: readonly string[], attempts: Record<string, AttemptStat>) {
  if (mistakes.includes(question.id)) return "From your mistake vault";
  const attempt = attempts[question.id];
  if (!attempt) return "New question";
  if (!attempt.lastCorrect) return "Last attempt missed";
  if (isDueForReview(attempt)) return "Due for revision";
  return "Accuracy builder";
}
