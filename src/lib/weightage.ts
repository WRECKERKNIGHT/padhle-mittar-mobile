import { syllabusForExam, syllabusSubjects } from "./syllabus";

export type Priority = "must" | "high" | "medium" | "low";

export type ChapterWeight = {
  exam: string;
  subject: string;
  chapter: string;
  weightPct: number;
  priority: Priority;
  avgMinutes: number;
  pyqCount: number;
  reason: string;
};

type Signal = { weight: number; minutes: number; pyq: number };

const signals: Record<string, Record<string, Signal>> = {
  Physics: {
    "Units & Measurements": { weight: 3, minutes: 35, pyq: 2 },
    Kinematics: { weight: 6, minutes: 45, pyq: 5 },
    "Laws of Motion": { weight: 6, minutes: 45, pyq: 5 },
    "Work, Energy & Power": { weight: 6, minutes: 45, pyq: 5 },
    "Rotational Motion": { weight: 7, minutes: 60, pyq: 6 },
    Gravitation: { weight: 4, minutes: 40, pyq: 3 },
    "Mechanical Properties of Solids": { weight: 3, minutes: 30, pyq: 2 },
    "Fluid Mechanics": { weight: 4, minutes: 45, pyq: 3 },
    "Thermal Properties": { weight: 4, minutes: 40, pyq: 3 },
    Thermodynamics: { weight: 6, minutes: 50, pyq: 5 },
    "Kinetic Theory": { weight: 4, minutes: 40, pyq: 3 },
    Oscillations: { weight: 4, minutes: 45, pyq: 3 },
    Waves: { weight: 6, minutes: 50, pyq: 5 },
    Electrostatics: { weight: 7, minutes: 60, pyq: 6 },
    "Current Electricity": { weight: 8, minutes: 55, pyq: 7 },
    "Moving Charges & Magnetism": { weight: 6, minutes: 55, pyq: 5 },
    "Magnetism & Matter": { weight: 4, minutes: 35, pyq: 3 },
    "Electromagnetic Induction": { weight: 5, minutes: 45, pyq: 4 },
    "Alternating Current": { weight: 5, minutes: 45, pyq: 4 },
    "Electromagnetic Waves": { weight: 3, minutes: 25, pyq: 2 },
    "Ray Optics": { weight: 7, minutes: 55, pyq: 6 },
    "Wave Optics": { weight: 5, minutes: 45, pyq: 4 },
    "Dual Nature of Matter": { weight: 4, minutes: 35, pyq: 3 },
    Atoms: { weight: 4, minutes: 35, pyq: 3 },
    Nuclei: { weight: 4, minutes: 35, pyq: 3 },
    "Semiconductor Electronics": { weight: 5, minutes: 40, pyq: 4 },
    "Experimental Skills": { weight: 5, minutes: 50, pyq: 4 },
  },
  Chemistry: {
    "Some Basic Concepts": { weight: 6, minutes: 45, pyq: 5 },
    "Atomic Structure": { weight: 7, minutes: 55, pyq: 6 },
    "Chemical Bonding": { weight: 8, minutes: 60, pyq: 7 },
    "Periodic Properties": { weight: 7, minutes: 45, pyq: 6 },
    "States of Matter": { weight: 4, minutes: 35, pyq: 3 },
    Thermodynamics: { weight: 7, minutes: 55, pyq: 6 },
    "Chemical Equilibrium": { weight: 6, minutes: 45, pyq: 5 },
    "Ionic Equilibrium": { weight: 6, minutes: 50, pyq: 5 },
    "Redox Reactions": { weight: 5, minutes: 40, pyq: 4 },
    Solutions: { weight: 6, minutes: 45, pyq: 5 },
    Electrochemistry: { weight: 6, minutes: 55, pyq: 5 },
    "Chemical Kinetics": { weight: 7, minutes: 55, pyq: 6 },
    "Surface Chemistry": { weight: 4, minutes: 30, pyq: 3 },
    "General Principles of Metallurgy": { weight: 4, minutes: 35, pyq: 3 },
    "p-Block Elements": { weight: 7, minutes: 55, pyq: 6 },
    "d & f-Block Elements": { weight: 6, minutes: 50, pyq: 5 },
    "Coordination Compounds": { weight: 7, minutes: 50, pyq: 6 },
    "Organic Chemistry Basics": { weight: 6, minutes: 50, pyq: 5 },
    Hydrocarbons: { weight: 6, minutes: 50, pyq: 5 },
    "Haloalkanes & Haloarenes": { weight: 5, minutes: 45, pyq: 4 },
    "Alcohols, Phenols & Ethers": { weight: 6, minutes: 50, pyq: 5 },
    "Aldehydes & Ketones": { weight: 6, minutes: 50, pyq: 5 },
    "Carboxylic Acids": { weight: 5, minutes: 45, pyq: 4 },
    Amines: { weight: 5, minutes: 45, pyq: 4 },
    Biomolecules: { weight: 4, minutes: 35, pyq: 3 },
    Polymers: { weight: 3, minutes: 25, pyq: 2 },
    "Practical Organic Chemistry": { weight: 4, minutes: 40, pyq: 3 },
  },
  Mathematics: {
    "Sets, Relations & Functions": { weight: 4, minutes: 35, pyq: 3 },
    "Complex Numbers": { weight: 6, minutes: 45, pyq: 5 },
    "Quadratic Equations": { weight: 6, minutes: 45, pyq: 5 },
    "Matrices & Determinants": { weight: 6, minutes: 45, pyq: 5 },
    "Permutations & Combinations": { weight: 5, minutes: 40, pyq: 4 },
    "Binomial Theorem": { weight: 5, minutes: 40, pyq: 4 },
    "Sequences & Series": { weight: 6, minutes: 45, pyq: 5 },
    Trigonometry: { weight: 6, minutes: 45, pyq: 5 },
    "Inverse Trigonometric Functions": { weight: 5, minutes: 35, pyq: 4 },
    "Straight Lines": { weight: 7, minutes: 50, pyq: 6 },
    "Conic Sections": { weight: 6, minutes: 50, pyq: 5 },
    "Three Dimensional Geometry": { weight: 6, minutes: 50, pyq: 5 },
    Vectors: { weight: 6, minutes: 45, pyq: 5 },
    Limits: { weight: 6, minutes: 40, pyq: 5 },
    "Application of Derivatives": { weight: 7, minutes: 55, pyq: 6 },
    Integrals: { weight: 7, minutes: 55, pyq: 6 },
    "Definite Integrals": { weight: 7, minutes: 55, pyq: 6 },
    "Differential Equations": { weight: 6, minutes: 45, pyq: 5 },
    Probability: { weight: 6, minutes: 45, pyq: 5 },
    Statistics: { weight: 5, minutes: 35, pyq: 4 },
    "Mathematical Reasoning": { weight: 3, minutes: 25, pyq: 2 },
  },
  Biology: {
    "Cell Biology": { weight: 8, minutes: 55, pyq: 7 },
    Biomolecules: { weight: 6, minutes: 45, pyq: 5 },
    "Plant Physiology": { weight: 7, minutes: 55, pyq: 6 },
    "Human Physiology": { weight: 9, minutes: 75, pyq: 8 },
    "Digestion & Absorption": { weight: 6, minutes: 45, pyq: 5 },
    Respiration: { weight: 6, minutes: 45, pyq: 5 },
    "Body Fluids & Circulation": { weight: 6, minutes: 45, pyq: 5 },
    Excretion: { weight: 5, minutes: 40, pyq: 4 },
    "Neural Control": { weight: 6, minutes: 45, pyq: 5 },
    Genetics: { weight: 9, minutes: 70, pyq: 8 },
    Evolution: { weight: 5, minutes: 40, pyq: 4 },
    "Human Reproduction": { weight: 7, minutes: 55, pyq: 6 },
    "Reproduction in Plants": { weight: 6, minutes: 45, pyq: 5 },
    "Diversity in Living World": { weight: 6, minutes: 50, pyq: 5 },
    Ecology: { weight: 7, minutes: 55, pyq: 6 },
    Biotechnology: { weight: 6, minutes: 50, pyq: 5 },
    "Molecular Basis of Inheritance": { weight: 8, minutes: 65, pyq: 7 },
    "Microbes & Human Welfare": { weight: 5, minutes: 40, pyq: 4 },
  },
  General: {
    "Current Affairs": { weight: 8, minutes: 45, pyq: 7 },
    "General Knowledge": { weight: 6, minutes: 35, pyq: 5 },
    "Quantitative Aptitude": { weight: 7, minutes: 50, pyq: 6 },
    "Logical Reasoning": { weight: 7, minutes: 45, pyq: 6 },
    "English Language": { weight: 6, minutes: 35, pyq: 5 },
  },
  Science: {
    "Chemical Reactions": { weight: 7, minutes: 45, pyq: 6 },
    "Acids, Bases & Salts": { weight: 6, minutes: 40, pyq: 5 },
    "Metals & Non-metals": { weight: 6, minutes: 45, pyq: 5 },
    "Carbon Compounds": { weight: 7, minutes: 50, pyq: 6 },
    "Life Processes": { weight: 7, minutes: 50, pyq: 6 },
    "Control & Coordination": { weight: 6, minutes: 45, pyq: 5 },
    Reproduction: { weight: 6, minutes: 45, pyq: 5 },
    "Heredity & Evolution": { weight: 6, minutes: 45, pyq: 5 },
    Light: { weight: 7, minutes: 50, pyq: 6 },
    Electricity: { weight: 7, minutes: 50, pyq: 6 },
    "Magnetic Effects": { weight: 6, minutes: 45, pyq: 5 },
    "Our Environment": { weight: 4, minutes: 30, pyq: 3 },
  },
  "Social Science": {
    "Nationalism in India": { weight: 7, minutes: 50, pyq: 6 },
    "Resources & Development": { weight: 6, minutes: 40, pyq: 5 },
    Federalism: { weight: 6, minutes: 40, pyq: 5 },
    "Political Parties": { weight: 6, minutes: 40, pyq: 5 },
    Development: { weight: 6, minutes: 40, pyq: 5 },
    "Sectors of Indian Economy": { weight: 6, minutes: 40, pyq: 5 },
    "Money & Credit": { weight: 6, minutes: 40, pyq: 5 },
    Globalisation: { weight: 5, minutes: 35, pyq: 4 },
  },
};

const examShares: Record<string, Record<string, number>> = {
  "jee-main": { Physics: 1 / 3, Chemistry: 1 / 3, Mathematics: 1 / 3 },
  "jee-advanced": { Physics: 1 / 3, Chemistry: 1 / 3, Mathematics: 1 / 3 },
  neet: { Physics: 0.25, Chemistry: 0.25, Biology: 0.5 },
  "cbse-12": { Physics: 0.25, Chemistry: 0.25, Mathematics: 0.25, Biology: 0.25 },
  "cbse-11": { Physics: 0.25, Chemistry: 0.25, Mathematics: 0.25, Biology: 0.25 },
  "cbse-10": { Science: 0.5, Mathematics: 0.35, "Social Science": 0.15 },
  cuet: { Physics: 0.2, Chemistry: 0.2, Mathematics: 0.2, Biology: 0.2, General: 0.2 },
  bitsat: { Physics: 0.3, Chemistry: 0.25, Mathematics: 0.3, General: 0.15 },
  nda: { Mathematics: 0.6, "General Ability": 0.4 },
  olympiads: { Physics: 0.25, Chemistry: 0.25, Mathematics: 0.25, Biology: 0.25 },
  "state-cet": { Physics: 0.25, Chemistry: 0.25, Mathematics: 0.25, Biology: 0.25 },
};

const defaultSignal: Signal = { weight: 4, minutes: 35, pyq: 3 };

function priorityFor(signal: Signal): Priority {
  if (signal.weight >= 8) return "must";
  if (signal.weight >= 6) return "high";
  if (signal.weight >= 4) return "medium";
  return "low";
}

function reasonFor(priority: Priority, minutes: number) {
  if (priority === "must") return "High weight and high return. Start here.";
  if (priority === "high") return "Frequently tested. Keep it warm.";
  if (priority === "medium") return "Steady marks. Do it after the musts.";
  return minutes >= 45 ? "Time-heavy and low-yield. Skip in a short plan." : "Low weight. Pick it only when you have slack.";
}

export function weightageForExam(exam: string): ChapterWeight[] {
  const chapters = syllabusForExam(exam);
  const shares = examShares[exam] ?? {};
  const subjects = syllabusSubjects(exam);
  const shareFor = (subject: string) => shares[subject] ?? 1 / Math.max(subjects.length, 1);

  return subjects.flatMap((subject) => {
    const subjectChapters = chapters.filter((chapter) => chapter.subject === subject);
    const subjectSignals = subjectChapters.map((chapter) => signals[subject]?.[chapter.name] ?? defaultSignal);
    const totalWeight = subjectSignals.reduce((sum, signal) => sum + signal.weight, 0) || 1;
    const subjectShare = shareFor(subject) * 100;

    return subjectChapters.map((chapter, index) => {
      const signal = subjectSignals[index];
      const priority = priorityFor(signal);
      return {
        exam,
        subject,
        chapter: chapter.name,
        weightPct: Math.round((subjectShare * signal.weight / totalWeight) * 10) / 10,
        priority,
        avgMinutes: signal.minutes,
        pyqCount: signal.pyq,
        reason: reasonFor(priority, signal.minutes),
      };
    });
  }).sort((a, b) => b.weightPct - a.weightPct);
}

export function weightForChapter(exam: string, subject: string, chapter: string) {
  return weightageForExam(exam).find(
    (row) => row.subject === subject && row.chapter.toLowerCase() === chapter.toLowerCase(),
  );
}

export function topChapters(
  exam: string,
  subjects: readonly string[],
  count = 6,
  maxMinutes = Number.POSITIVE_INFINITY,
) {
  const wanted = new Set(subjects);
  const rows = weightageForExam(exam).filter(
    (row) => (wanted.size === 0 || wanted.has(row.subject)) && row.avgMinutes <= maxMinutes,
  );
  const musts = rows.filter((row) => row.priority === "must" || row.priority === "high");
  const source = musts.length >= count ? musts : [...musts, ...rows.filter((row) => !musts.includes(row))];
  return source
    .sort((a, b) => b.weightPct / b.avgMinutes - a.weightPct / a.avgMinutes)
    .slice(0, count);
}

export function topChaptersForSubject(exam: string, subject: string, count = 3) {
  return topChapters(exam, [subject], count).filter((row) => row.subject === subject);
}

export const priorityLabels: Record<Priority, string> = {
  must: "Must do",
  high: "High",
  medium: "Medium",
  low: "Low / skip",
};
