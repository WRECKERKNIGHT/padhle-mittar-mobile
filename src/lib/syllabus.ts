import { examBySlug } from "./content";
import { questionsForExam } from "./question-bank";

export type SyllabusChapter = {
  name: string;
  subject: string;
  topics: string[];
};

const physics: string[] = [
  "Units & Measurements",
  "Kinematics",
  "Laws of Motion",
  "Work, Energy & Power",
  "Rotational Motion",
  "Gravitation",
  "Mechanical Properties of Solids",
  "Fluid Mechanics",
  "Thermal Properties",
  "Thermodynamics",
  "Kinetic Theory",
  "Oscillations",
  "Waves",
  "Electrostatics",
  "Current Electricity",
  "Moving Charges & Magnetism",
  "Magnetism & Matter",
  "Electromagnetic Induction",
  "Alternating Current",
  "Electromagnetic Waves",
  "Ray Optics",
  "Wave Optics",
  "Dual Nature of Matter",
  "Atoms",
  "Nuclei",
  "Semiconductor Electronics",
  "Experimental Skills",
];

const chemistry: string[] = [
  "Some Basic Concepts",
  "Atomic Structure",
  "Chemical Bonding",
  "Periodic Properties",
  "States of Matter",
  "Thermodynamics",
  "Chemical Equilibrium",
  "Ionic Equilibrium",
  "Redox Reactions",
  "Solutions",
  "Electrochemistry",
  "Chemical Kinetics",
  "Surface Chemistry",
  "General Principles of Metallurgy",
  "p-Block Elements",
  "d & f-Block Elements",
  "Coordination Compounds",
  "Organic Chemistry Basics",
  "Hydrocarbons",
  "Haloalkanes & Haloarenes",
  "Alcohols, Phenols & Ethers",
  "Aldehydes & Ketones",
  "Carboxylic Acids",
  "Amines",
  "Biomolecules",
  "Polymers",
  "Practical Organic Chemistry",
];

const mathematics: string[] = [
  "Sets, Relations & Functions",
  "Complex Numbers",
  "Quadratic Equations",
  "Matrices & Determinants",
  "Permutations & Combinations",
  "Binomial Theorem",
  "Sequences & Series",
  "Trigonometry",
  "Inverse Trigonometric Functions",
  "Straight Lines",
  "Conic Sections",
  "Three Dimensional Geometry",
  "Vectors",
  "Limits",
  "Application of Derivatives",
  "Integrals",
  "Definite Integrals",
  "Differential Equations",
  "Probability",
  "Statistics",
  "Mathematical Reasoning",
];

const biology: string[] = [
  "Cell Biology",
  "Biomolecules",
  "Plant Physiology",
  "Human Physiology",
  "Digestion & Absorption",
  "Respiration",
  "Body Fluids & Circulation",
  "Excretion",
  "Neural Control",
  "Genetics",
  "Evolution",
  "Human Reproduction",
  "Reproduction in Plants",
  "Diversity in Living World",
  "Ecology",
  "Biotechnology",
  "Molecular Basis of Inheritance",
  "Microbes & Human Welfare",
];

const general: string[] = [
  "Current Affairs",
  "General Knowledge",
  "Quantitative Aptitude",
  "Logical Reasoning",
  "English Language",
];

const chapterList = (subject: string, names: string[]): SyllabusChapter[] =>
  names.map((name) => ({ name, subject, topics: [name] }));

const physicsChapters = chapterList("Physics", physics);
const chemistryChapters = chapterList("Chemistry", chemistry);
const mathematicsChapters = chapterList("Mathematics", mathematics);
const biologyChapters = chapterList("Biology", biology);
const generalChapters = chapterList("General", general);

const byExam: Record<string, SyllabusChapter[]> = {
  "jee-main": [...physicsChapters, ...chemistryChapters, ...mathematicsChapters],
  "jee-advanced": [...physicsChapters, ...chemistryChapters, ...mathematicsChapters],
  neet: [...physicsChapters, ...chemistryChapters, ...biologyChapters],
  "cbse-12": [...physicsChapters, ...chemistryChapters, ...mathematicsChapters, ...biologyChapters],
  "cbse-11": [...physicsChapters, ...chemistryChapters, ...mathematicsChapters, ...biologyChapters],
  "cbse-10": [
    ...chapterList("Science", [
      "Chemical Reactions",
      "Acids, Bases & Salts",
      "Metals & Non-metals",
      "Carbon Compounds",
      "Life Processes",
      "Control & Coordination",
      "Reproduction",
      "Heredity & Evolution",
      "Light",
      "Electricity",
      "Magnetic Effects",
      "Our Environment",
    ]),
    ...chapterList("Mathematics", [
      "Real Numbers",
      "Polynomials",
      "Linear Equations",
      "Quadratic Equations",
      "Arithmetic Progressions",
      "Triangles",
      "Coordinate Geometry",
      "Trigonometry",
      "Circles",
      "Surface Areas & Volumes",
      "Statistics",
      "Probability",
    ]),
    ...chapterList("Social Science", [
      "Nationalism in India",
      "Resources & Development",
      "Federalism",
      "Political Parties",
      "Development",
      "Sectors of Indian Economy",
      "Money & Credit",
      "Globalisation",
    ]),
  ],
  cuet: [...physicsChapters, ...chemistryChapters, ...mathematicsChapters, ...biologyChapters, ...generalChapters],
  bitsat: [...physicsChapters, ...chemistryChapters, ...mathematicsChapters, ...generalChapters],
  nda: [
    ...mathematicsChapters,
    ...chapterList("General Ability", ["English", "General Knowledge", "Current Events", "Science Basics"]),
  ],
  olympiads: [...physicsChapters, ...chemistryChapters, ...biologyChapters, ...mathematicsChapters],
  imucet: [
    ...physicsChapters.filter((chapter) =>
      ["Kinematics", "Laws of Motion", "Work, Energy & Power", "Gravitation", "Current Electricity", "Waves", "Thermodynamics"].includes(chapter.name),
    ),
    ...chemistryChapters.filter((chapter) =>
      ["Some Basic Concepts", "Atomic Structure", "Chemical Bonding", "States of Matter", "Chemical Equilibrium", "Redox Reactions", "Solutions"].includes(chapter.name),
    ),
    ...mathematicsChapters.filter((chapter) =>
      ["Quadratic Equations", "Sequences & Series", "Straight Lines", "Matrices & Determinants", "Limits", "Probability", "Trigonometry"].includes(chapter.name),
    ),
    ...chapterList("General", ["English Language", "General Aptitude", "Logical Reasoning", "Current Affairs"]),
  ],
  "state-cet": [...physicsChapters, ...chemistryChapters, ...mathematicsChapters, ...biologyChapters],
};

export function syllabusForExam(examSlug: string): SyllabusChapter[] {
  return byExam[examSlug] ?? byExam["jee-main"];
}

export function syllabusSubjects(examSlug: string): string[] {
  return Array.from(new Set(syllabusForExam(examSlug).map((chapter) => chapter.subject)));
}

export function chaptersFor(examSlug: string, subject: string): SyllabusChapter[] {
  return syllabusForExam(examSlug).filter((chapter) => chapter.subject === subject);
}

export const syllabusKey = (exam: string, subject: string, chapter: string) =>
  `${exam}::${subject}::${chapter}`;

export function chapterForTopic(topic: string): string {
  const normalized = topic.toLowerCase();
  const all = [...physics, ...chemistry, ...mathematics, ...biology];
  const exact = all.find((chapter) => chapter.toLowerCase() === normalized);
  if (exact) return exact;
  const loose = all.find((chapter) => {
    const first = chapter.toLowerCase().split(/[^a-z]+/).filter(Boolean)[0];
    return first ? normalized.includes(first) || chapter.toLowerCase().includes(normalized) : false;
  });
  return loose ?? topic;
}

export function questionCountForChapter(examSlug: string, subject: string, chapter: string) {
  return questionsForExam(examSlug).filter(
    (question) =>
      question.subject === subject &&
      (question.topic === chapter || chapterForTopic(question.topic) === chapter),
  ).length;
}

export function syllabusStats(examSlug: string, statuses: Record<string, string>) {
  const chapters = syllabusForExam(examSlug);
  const done = chapters.filter((chapter) => {
    const status = statuses[syllabusKey(examSlug, chapter.subject, chapter.name)];
    return status === "revised" || status === "confident";
  }).length;
  return { total: chapters.length, done, percent: chapters.length ? Math.round((done / chapters.length) * 100) : 0 };
}

export function examLabel(examSlug: string) {
  return examBySlug(examSlug)?.name ?? "JEE Main";
}
