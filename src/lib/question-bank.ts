import { bookQuestions } from "./book-questions";
import { examBankQuestions } from "./exam-bank";
import { importedMeta, importedQuestions } from "./imported-seed";
import { forgedQuestions } from "./question-forge";
import { questions } from "./seed";
import type { Difficulty, Question, QuestionStatus, Subject } from "./types";

type QuestionEntry = {
  question: Question;
  status: QuestionStatus;
  examSlugs: string[];
};

const examBySubject: Record<string, string[]> = {
  Physics: ["jee-main", "jee-advanced", "neet", "cbse-12"],
  Chemistry: ["jee-main", "jee-advanced", "neet", "cbse-12"],
  Mathematics: ["jee-main", "jee-advanced", "cbse-12", "bitsat"],
  Biology: ["neet", "cbse-12"],
  General: ["cuet", "cbse-12"],
};

const coreEntries: QuestionEntry[] = questions.map((question, index) => {
  const inReview = index % 11 === 0;
  return {
    question,
    status: inReview ? "in_review" : "published",
    examSlugs: examBySubject[question.subject] ?? ["jee-main"],
  };
});

const bookEntries: QuestionEntry[] = bookQuestions.map((question) => ({
  question,
  status: "published",
  examSlugs: examBySubject[question.subject] ?? ["jee-main"],
}));

const importedStatus: QuestionStatus =
  importedMeta.status === "in_review" ? "in_review" : importedMeta.status === "draft" ? "draft" : "published";

const importedEntries: QuestionEntry[] = importedQuestions.map((question) => ({
  question,
  status: importedStatus,
  examSlugs: importedMeta.examSlugs.length
    ? importedMeta.examSlugs
    : examBySubject[question.subject] ?? ["jee-main"],
}));

const generatedEntries: QuestionEntry[] = examBankQuestions.map((question) => ({
  question,
  status: "published",
  examSlugs: question.examSlugs ?? examBySubject[question.subject] ?? ["jee-main"],
}));

const forgedEntries: QuestionEntry[] = forgedQuestions.map((question) => ({
  question,
  status: "published",
  examSlugs: question.examSlugs ?? examBySubject[question.subject] ?? ["jee-main"],
}));

const questionBank: QuestionEntry[] = [
  ...coreEntries,
  ...bookEntries,
  ...importedEntries,
  ...generatedEntries,
  ...forgedEntries,
];

export const publishedQuestions = questionBank
  .filter((entry) => entry.status === "published")
  .map((entry) => entry.question);

export const publishedQuestionById = new Map(publishedQuestions.map((question) => [question.id, question]));

const entryById = new Map(questionBank.map((entry) => [entry.question.id, entry]));

export function examSlugsForQuestion(question: Question) {
  return entryById.get(question.id)?.examSlugs ?? question.examSlugs ?? examBySubject[question.subject] ?? ["jee-main"];
}

const examIndex = new Map<string, Question[]>();
for (const question of publishedQuestions) {
  for (const slug of examSlugsForQuestion(question)) {
    const bucket = examIndex.get(slug);
    if (bucket) bucket.push(question);
    else examIndex.set(slug, [question]);
  }
}

export function questionsForExam(exam: string) {
  return examIndex.get(exam) ?? [];
}

export function questionsForExamDifficulty(exam: string, difficulty: Difficulty | "All") {
  const pool = questionsForExam(exam);
  return difficulty === "All" ? pool : pool.filter((question) => question.difficulty === difficulty);
}

export function pyqQuestionsForExam(exam: string) {
  return questionsForExam(exam).filter((question) => question.source === "pyq-style" || question.pyqYear);
}

const subjectOrder: Subject[] = ["Physics", "Chemistry", "Mathematics", "Biology", "General"];

export function examSubjects(exam: string): Subject[] {
  const present = new Set(questionsForExam(exam).map((question) => question.subject));
  return subjectOrder.filter((subject) => present.has(subject));
}

type BankSummary = ReturnType<typeof computeSummary>;

let cachedSummary: BankSummary | null = null;

function computeSummary() {
  const bySubject = publishedQuestions.reduce<Record<string, number>>((acc, question) => {
    acc[question.subject] = (acc[question.subject] ?? 0) + 1;
    return acc;
  }, {});
  const byDifficulty = publishedQuestions.reduce<Record<string, number>>((acc, question) => {
    acc[question.difficulty] = (acc[question.difficulty] ?? 0) + 1;
    return acc;
  }, {});
  const byExam = Array.from(examIndex.entries()).reduce<Record<string, number>>((acc, [slug, list]) => {
    acc[slug] = list.length;
    return acc;
  }, {});
  return {
    total: questionBank.length,
    published: publishedQuestions.length,
    draft: questionBank.filter((entry) => entry.status === "draft").length,
    inReview: questionBank.filter((entry) => entry.status === "in_review").length,
    bySubject,
    byDifficulty,
    byExam,
    duplicatePrompts: questionBank.length - new Set(questionBank.map((entry) => entry.question.prompt)).size,
  };
}

export function bankSummary() {
  if (!cachedSummary) cachedSummary = computeSummary();
  return cachedSummary;
}
