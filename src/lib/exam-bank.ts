import type { Difficulty, Question, Subject } from "./types";

const examSubjects: Record<string, Subject[]> = {
  "jee-main": ["Physics", "Chemistry", "Mathematics"],
  "jee-advanced": ["Physics", "Chemistry", "Mathematics"],
  neet: ["Physics", "Chemistry", "Biology"],
  "cbse-12": ["Physics", "Chemistry", "Mathematics", "Biology"],
  "cbse-11": ["Physics", "Chemistry", "Mathematics", "Biology"],
  cuet: ["Physics", "Chemistry", "Mathematics", "Biology", "General"],
  bitsat: ["Physics", "Chemistry", "Mathematics", "General"],
  nda: ["Mathematics", "General"],
  olympiads: ["Physics", "Chemistry", "Mathematics", "Biology"],
  "state-cet": ["Physics", "Chemistry", "Mathematics", "Biology"],
};

const prefixes: Record<Subject, string> = {
  Physics: "phy",
  Chemistry: "chem",
  Mathematics: "math",
  Biology: "bio",
  General: "gen",
};

const difficultyXp: Record<Difficulty, number> = { easy: 30, medium: 40, hard: 55 };

function examTags(subject: Subject) {
  return Object.entries(examSubjects)
    .filter(([, subjects]) => subjects.includes(subject))
    .map(([slug]) => slug);
}

function uniqueOptions(options: string[], answer: number) {
  const correct = options[answer];
  const seen = new Set<string>();
  const deduped: string[] = [];
  let nextAnswer = 0;
  for (const option of options) {
    if (seen.has(option)) continue;
    seen.add(option);
    if (option === correct) nextAnswer = deduped.length;
    deduped.push(option);
  }
  for (const fallback of ["None of these", "Cannot be determined", "All of these"]) {
    if (deduped.length >= 4) break;
    if (seen.has(fallback)) continue;
    seen.add(fallback);
    deduped.push(fallback);
  }
  return { options: deduped, answer: nextAnswer };
}

function make(
  id: number,
  subject: Subject,
  topic: string,
  difficulty: Difficulty,
  prompt: string,
  rawOptions: string[],
  rawAnswer: number,
  explanation: string,
  index: number,
): Question {
  const tags = examTags(subject);
  const isPattern = index % 3 === 0;
  const { options, answer } = uniqueOptions(rawOptions, rawAnswer);
  return {
    id: `${prefixes[subject]}-${1000 + id}`,
    subject,
    topic,
    difficulty,
    prompt,
    options,
    answer,
    explanation,
    xp: difficultyXp[difficulty],
    examSlugs: tags,
    pyqYear: isPattern ? [2024, 2023, 2022, 2021][index % 4] : undefined,
    pyqPaper: isPattern ? `${tags[0] ?? "exam"} pattern set` : undefined,
    source: isPattern ? "pyq-style" : "original",
  };
}

function physicsBank() {
  const rows: Question[] = [];
  let id = 0;
  for (let i = 0; i < 5; i += 1) {
    const a = 2 + i;
    const t = 3 + i;
    rows.push(
      make(
        id++,
        "Physics",
        "Kinematics",
        "easy",
        `A body starts from rest and moves with uniform acceleration $a = ${a}\\,\\text{m/s}^2$ for $t = ${t}\\,\\text{s}$. Find its final velocity.`,
        [`$${a * t}\\,\\text{m/s}$`, `$${a + t}\\,\\text{m/s}$`, `$${a * t / 2}\\,\\text{m/s}$`, `$${a * t + 2}\\,\\text{m/s}$`],
        0,
        `Using $v = u + at$ with $u = 0$: $v = ${a} \\times ${t} = ${a * t}\\,\\text{m/s}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const u = 5 + i;
    const a = 2 + i;
    const t = 2 + i;
    rows.push(
      make(
        id++,
        "Physics",
        "Kinematics",
        "easy",
        `A car has initial velocity $u = ${u}\\,\\text{m/s}$ and acceleration $a = ${a}\\,\\text{m/s}^2$. Find its velocity after $${t}\\,\\text{s}$.`,
        [`$${u + a * t}\\,\\text{m/s}$`, `$${u * a * t}\\,\\text{m/s}$`, `$${u + a + t}\\,\\text{m/s}$`, `$${u - a * t}\\,\\text{m/s}$`],
        0,
        `$v = u + at = ${u} + ${a} \\times ${t} = ${u + a * t}\\,\\text{m/s}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const a = 2 + i;
    const t = 2 + i;
    const s = 0.5 * a * t * t;
    rows.push(
      make(
        id++,
        "Physics",
        "Kinematics",
        "medium",
        `An object starts from rest with acceleration $a = ${a}\\,\\text{m/s}^2$. How far does it travel in $${t}\\,\\text{s}$?`,
        [`$${s}\\,\\text{m}$`, `$${a * t}\\,\\text{m}$`, `$${s * 2}\\,\\text{m}$`, `$${a * t * t}\\,\\text{m}$`],
        0,
        `$s = ut + \\frac{1}{2}at^2$. With $u = 0$, $s = \\frac{1}{2} \\times ${a} \\times ${t}^2 = ${s}\\,\\text{m}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const u = 10 + 5 * i;
    const time = (2 * u) / 10;
    rows.push(
      make(
        id++,
        "Physics",
        "Kinematics",
        "medium",
        `A ball is thrown vertically up with speed $u = ${u}\\,\\text{m/s}$. Taking $g = 10\\,\\text{m/s}^2$, find its total time of flight.`,
        [`$${time}\\,\\text{s}$`, `$${u / 10}\\,\\text{s}$`, `$${u / 5}\\,\\text{s}$`, `$${time + 2}\\,\\text{s}$`],
        0,
        `Time of flight $T = \\frac{2u}{g} = \\frac{2 \\times ${u}}{10} = ${time}\\,\\text{s}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const current = 2 + i;
    const resistance = 5 + i;
    const voltage = current * resistance;
    rows.push(
      make(
        id++,
        "Physics",
        "Current Electricity",
        "easy",
        `A resistor of $${resistance}\\,\\Omega$ carries a current of $${current}\\,\\text{A}$. Find the potential difference across it.`,
        [`$${voltage}\\,\\text{V}$`, `$${current + resistance}\\,\\text{V}$`, `$${voltage / 2}\\,\\text{V}$`, `$${resistance / current}\\,\\text{V}$`],
        0,
        `Ohm's law: $V = IR = ${current} \\times ${resistance} = ${voltage}\\,\\text{V}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const voltage = 10 + 2 * i;
    const current = 2 + i;
    const power = voltage * current;
    rows.push(
      make(
        id++,
        "Physics",
        "Current Electricity",
        "easy",
        `A device draws $${current}\\,\\text{A}$ at $${voltage}\\,\\text{V}$. What is its power?`,
        [`$${power}\\,\\text{W}$`, `$${voltage + current}\\,\\text{W}$`, `$${power / 2}\\,\\text{W}$`, `$${voltage / current}\\,\\text{W}$`],
        0,
        `$P = VI = ${voltage} \\times ${current} = ${power}\\,\\text{W}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const r1 = 2 + i;
    const r2 = 3 + i;
    rows.push(
      make(
        id++,
        "Physics",
        "Current Electricity",
        "easy",
        `Two resistors $${r1}\\,\\Omega$ and $${r2}\\,\\Omega$ are connected in series. Find the equivalent resistance.`,
        [`$${r1 + r2}\\,\\Omega$`, `$${r1 * r2}\\,\\Omega$`, `$${Math.abs(r1 - r2)}\\,\\Omega$`, `$${(r1 + r2) / 2}\\,\\Omega$`],
        0,
        `In series, $R_{eq} = R_1 + R_2 = ${r1} + ${r2} = ${r1 + r2}\\,\\Omega$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const r1 = 6 + 6 * i;
    const r2 = 3 + 3 * i;
    const r = (r1 * r2) / (r1 + r2);
    rows.push(
      make(
        id++,
        "Physics",
        "Current Electricity",
        "medium",
        `Two resistors $${r1}\\,\\Omega$ and $${r2}\\,\\Omega$ are connected in parallel. Find the equivalent resistance.`,
        [`$${r}\\,\\Omega$`, `$${r1 + r2}\\,\\Omega$`, `$${r * 2}\\,\\Omega$`, `$${r1 - r2}\\,\\Omega$`],
        0,
        `$\\frac{1}{R} = \\frac{1}{${r1}} + \\frac{1}{${r2}}$, so $R = \\frac{${r1} \\times ${r2}}{${r1} + ${r2}} = ${r}\\,\\Omega$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const force = 10 + 2 * i;
    const distance = 3 + i;
    rows.push(
      make(
        id++,
        "Physics",
        "Work, Energy & Power",
        "easy",
        `A constant force of $${force}\\,\\text{N}$ moves an object by $${distance}\\,\\text{m}$ along its direction. Find the work done.`,
        [`$${force * distance}\\,\\text{J}$`, `$${force + distance}\\,\\text{J}$`, `$${force * distance / 2}\\,\\text{J}$`, `$${distance / force}\\,\\text{J}$`],
        0,
        `$W = Fs = ${force} \\times ${distance} = ${force * distance}\\,\\text{J}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const mass = 2 + i;
    const speed = 4 + i;
    const ke = 0.5 * mass * speed * speed;
    rows.push(
      make(
        id++,
        "Physics",
        "Work, Energy & Power",
        "medium",
        `Find the kinetic energy of a body of mass $${mass}\\,\\text{kg}$ moving at $${speed}\\,\\text{m/s}$.`,
        [`$${ke}\\,\\text{J}$`, `$${mass * speed}\\,\\text{J}$`, `$${ke * 2}\\,\\text{J}$`, `$${mass * speed * speed}\\,\\text{J}$`],
        0,
        `$KE = \\frac{1}{2}mv^2 = \\frac{1}{2} \\times ${mass} \\times ${speed}^2 = ${ke}\\,\\text{J}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const mass = 2 + i;
    const speed = 3 + i;
    rows.push(
      make(
        id++,
        "Physics",
        "Laws of Motion",
        "easy",
        `Find the momentum of a body of mass $${mass}\\,\\text{kg}$ moving at $${speed}\\,\\text{m/s}$.`,
        [`$${mass * speed}\\,\\text{kg m/s}$`, `$${mass + speed}\\,\\text{kg m/s}$`, `$${mass * speed / 2}\\,\\text{kg m/s}$`, `$${speed / mass}\\,\\text{kg m/s}$`],
        0,
        `$p = mv = ${mass} \\times ${speed} = ${mass * speed}\\,\\text{kg m/s}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const period = [0.5, 0.25, 2, 4, 5][i];
    const frequency = 1 / period;
    rows.push(
      make(
        id++,
        "Physics",
        "Oscillations",
        "medium",
        `A wave has time period $T = ${period}\\,\\text{s}$. Find its frequency.`,
        [`$${frequency}\\,\\text{Hz}$`, `$${period}\\,\\text{Hz}$`, `$${frequency * 2}\\,\\text{Hz}$`, `$${1 / (2 * period)}\\,\\text{Hz}$`],
        0,
        `$f = \\frac{1}{T} = \\frac{1}{${period}} = ${frequency}\\,\\text{Hz}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const frequency = 50 + 10 * i;
    const wavelength = 2 + i;
    rows.push(
      make(
        id++,
        "Physics",
        "Waves",
        "easy",
        `A wave has frequency $${frequency}\\,\\text{Hz}$ and wavelength $${wavelength}\\,\\text{m}$. Find its speed.`,
        [`$${frequency * wavelength}\\,\\text{m/s}$`, `$${frequency + wavelength}\\,\\text{m/s}$`, `$${frequency / wavelength}\\,\\text{m/s}$`, `$${wavelength / frequency}\\,\\text{m/s}$`],
        0,
        `$v = f\\lambda = ${frequency} \\times ${wavelength} = ${frequency * wavelength}\\,\\text{m/s}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const mass = 20 + 10 * i;
    const volume = 2 + i;
    rows.push(
      make(
        id++,
        "Physics",
        "Fluid Mechanics",
        "easy",
        `A body of mass $${mass}\\,\\text{g}$ has volume $${volume}\\,\\text{cm}^3$. Find its density.`,
        [`$${mass / volume}\\,\\text{g/cm}^3$`, `$${mass * volume}\\,\\text{g/cm}^3$`, `$${volume / mass}\\,\\text{g/cm}^3$`, `$${mass + volume}\\,\\text{g/cm}^3$`],
        0,
        `$\\rho = \\frac{m}{V} = \\frac{${mass}}{${volume}} = ${mass / volume}\\,\\text{g/cm}^3$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const force = 100 + 20 * i;
    const area = 2 + i;
    rows.push(
      make(
        id++,
        "Physics",
        "Fluid Mechanics",
        "easy",
        `A force of $${force}\\,\\text{N}$ acts on area $${area}\\,\\text{m}^2$. Find the pressure.`,
        [`$${force / area}\\,\\text{Pa}$`, `$${force * area}\\,\\text{Pa}$`, `$${area / force}\\,\\text{Pa}$`, `$${force + area}\\,\\text{Pa}$`],
        0,
        `$P = \\frac{F}{A} = \\frac{${force}}{${area}} = ${force / area}\\,\\text{Pa}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const mass = 1 + i;
    const delta = 10 + 5 * i;
    const heat = mass * 1 * delta;
    rows.push(
      make(
        id++,
        "Physics",
        "Thermal Properties",
        "medium",
        `Find the heat needed to raise $${mass}\\,\\text{kg}$ of water by $${delta}^\\circ\\text{C}$. Take specific heat $c = 1\\,\\text{kcal/kg}^\\circ\\text{C}$.`,
        [`$${heat}\\,\\text{kcal}$`, `$${mass + delta}\\,\\text{kcal}$`, `$${heat / 2}\\,\\text{kcal}$`, `$${mass * delta * delta}\\,\\text{kcal}$`],
        0,
        `$Q = mc\\Delta T = ${mass} \\times 1 \\times ${delta} = ${heat}\\,\\text{kcal}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const current = 2 + i;
    const time = 3 + i;
    rows.push(
      make(
        id++,
        "Physics",
        "Current Electricity",
        "easy",
        `A current of $${current}\\,\\text{A}$ flows for $${time}\\,\\text{s}$. Find the charge that passes.`,
        [`$${current * time}\\,\\text{C}$`, `$${current + time}\\,\\text{C}$`, `$${current / time}\\,\\text{C}$`, `$${time / current}\\,\\text{C}$`],
        0,
        `$Q = It = ${current} \\times ${time} = ${current * time}\\,\\text{C}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const initial = 10 + 2 * i;
    const final = 30 + 4 * i;
    const time = 4 + i;
    const acceleration = (final - initial) / time;
    rows.push(
      make(
        id++,
        "Physics",
        "Kinematics",
        "medium",
        `A body's velocity changes from $${initial}\\,\\text{m/s}$ to $${final}\\,\\text{m/s}$ in $${time}\\,\\text{s}$. Find its average acceleration.`,
        [`$${acceleration}\\,\\text{m/s}^2$`, `$${final - initial}\\,\\text{m/s}^2$`, `$${final + initial}\\,\\text{m/s}^2$`, `$${time / (final - initial)}\\,\\text{m/s}^2$`],
        0,
        `$a = \\frac{v - u}{t} = \\frac{${final} - ${initial}}{${time}} = ${acceleration}\\,\\text{m/s}^2$.`,
        id,
      ),
    );
  }
  return rows;
}

function chemistryBank() {
  const rows: Question[] = [];
  let id = 1000;
  const molarMasses = [18, 44, 58.5, 100, 17];
  const compounds = ["H$_2$O", "CO$_2$", "NaCl", "CaCO$_3$", "NH$_3$"];
  for (let i = 0; i < 5; i += 1) {
    const mass = molarMasses[i];
    rows.push(
      make(
        id++,
        "Chemistry",
        "Some Basic Concepts",
        "easy",
        `Find the number of moles in $${mass}\\,\\text{g}$ of ${compounds[i]}.`,
        ["$1\\,\\text{mol}$", "$0.5\\,\\text{mol}$", "$2\\,\\text{mol}$", "$18\\,\\text{mol}$"],
        0,
        `Moles $= \\frac{\\text{mass}}{\\text{molar mass}} = \\frac{${mass}}{${molarMasses[i]}} = 1\\,\\text{mol}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const moles = 0.5 + 0.5 * i;
    const volume = 0.5 + 0.5 * i;
    const molarity = moles / volume;
    rows.push(
      make(
        id++,
        "Chemistry",
        "Solutions",
        "medium",
        `$${moles}\\,\\text{mol}$ of solute is dissolved in $${volume}\\,\\text{L}$ of solution. Find the molarity.`,
        [`$${molarity}\\,\\text{M}$`, `$${moles * volume}\\,\\text{M}$`, `$${volume / moles}\\,\\text{M}$`, `$${moles + volume}\\,\\text{M}$`],
        0,
        `$M = \\frac{n}{V} = \\frac{${moles}}{${volume}} = ${molarity}\\,\\text{M}$.`,
        id,
      ),
    );
  }
  const hydrogen = [0.01, 0.001, 0.0001, 0.1, 1];
  for (let i = 0; i < 5; i += 1) {
    const h = hydrogen[i];
    const ph = -Math.log10(h);
    rows.push(
      make(
        id++,
        "Chemistry",
        "Ionic Equilibrium",
        "medium",
        `Find the pH of a solution with $[H^+] = ${h}\\,\\text{M}$.`,
        [`$${ph}$`, `$${14 - ph}$`, `$${ph + 1}$`, `$${7}$`],
        0,
        `$pH = -\\log[H^+] = -\\log(${h}) = ${ph}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const ph = 2 + i;
    rows.push(
      make(
        id++,
        "Chemistry",
        "Ionic Equilibrium",
        "easy",
        `A solution has $pH = ${ph}$. Find its pOH at $25^\\circ\\text{C}$.`,
        [`$${14 - ph}$`, `$${ph}$`, `$${7 + ph}$`, `$${14 + ph}$`],
        0,
        `At $25^\\circ\\text{C}$, $pH + pOH = 14$. So $pOH = 14 - ${ph} = ${14 - ph}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const m1 = 2 + i;
    const v1 = 10 + 10 * i;
    const v2 = 20 + 10 * i;
    const m2 = (m1 * v1) / v2;
    rows.push(
      make(
        id++,
        "Chemistry",
        "Solutions",
        "medium",
        `$${m1}\\,\\text{M}$ solution of volume $${v1}\\,\\text{mL}$ is diluted to $${v2}\\,\\text{mL}$. Find the new molarity.`,
        [`$${m2}\\,\\text{M}$`, `$${m1 + v1 / v2}\\,\\text{M}$`, `$${m1 * v2 / v1}\\,\\text{M}$`, `$${m1 - v1 / v2}\\,\\text{M}$`],
        0,
        `$M_1V_1 = M_2V_2$, so $M_2 = \\frac{${m1} \\times ${v1}}{${v2}} = ${m2}\\,\\text{M}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const p1 = 1 + i;
    const v1 = 2 + i;
    const v2 = 4 + 2 * i;
    const p2 = (p1 * v1) / v2;
    rows.push(
      make(
        id++,
        "Chemistry",
        "States of Matter",
        "medium",
        `A gas at $${p1}\\,\\text{atm}$ occupies $${v1}\\,\\text{L}$. At constant temperature, its volume becomes $${v2}\\,\\text{L}$. Find the new pressure.`,
        [`$${p2}\\,\\text{atm}$`, `$${p1 + v1 + v2}\\,\\text{atm}$`, `$${p1 * v2 / v1}\\,\\text{atm}$`, `$${v2 / (p1 * v1)}\\,\\text{atm}$`],
        0,
        `Boyle's law: $P_1V_1 = P_2V_2$. So $P_2 = \\frac{${p1} \\times ${v1}}{${v2}} = ${p2}\\,\\text{atm}$.`,
        id,
      ),
    );
  }
  const oxidation = [
    ["H$_2$SO$_4$", "S", "+6"],
    ["HNO$_3$", "N", "+5"],
    ["CO$_2$", "C", "+4"],
    ["KMnO$_4$", "Mn", "+7"],
    ["K$_2$Cr$_2$O$_7$", "Cr", "+6"],
  ];
  for (let i = 0; i < 5; i += 1) {
    const [compound, element, answer] = oxidation[i];
    rows.push(
      make(
        id++,
        "Chemistry",
        "Redox Reactions",
        "medium",
        `Find the oxidation state of ${element} in ${compound}.`,
        [`$${answer}$`, `$+2$`, `$+3$`, `$+7$`],
        0,
        `Using the usual oxidation states of the other atoms, ${element} in ${compound} comes out to $${answer}$.`,
        id,
      ),
    );
  }
  const moleculeCounts = [0.5, 1, 2, 0.1, 0.25];
  for (let i = 0; i < 5; i += 1) {
    const n = moleculeCounts[i];
    const count = n * 6.022;
    rows.push(
      make(
        id++,
        "Chemistry",
        "Some Basic Concepts",
        "medium",
        `How many molecules are present in $${n}\\,\\text{mol}$ of a substance? Use $N_A = 6.022 \\times 10^{23}$.`,
        [`$${count} \\times 10^{23}$`, `$${n} \\times 10^{23}$`, `$${count * 2} \\times 10^{23}$`, `$${6.022} \\times 10^{23}$`],
        0,
        `Number of molecules $= nN_A = ${n} \\times 6.022 \\times 10^{23} = ${count} \\times 10^{23}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const solute = 5 + 5 * i;
    const solution = 100;
    const percent = (solute / solution) * 100;
    rows.push(
      make(
        id++,
        "Chemistry",
        "Some Basic Concepts",
        "easy",
        `Find the mass percentage of solute when $${solute}\\,\\text{g}$ is present in $${solution}\\,\\text{g}$ of solution.`,
        [`$${percent}\\%$`, `$${solute}\\%$`, `$${percent / 2}\\%$`, `$${100 - percent}\\%$`],
        0,
        `Mass $\\% = \\frac{${solute}}{${solution}} \\times 100 = ${percent}\\%$.`,
        id,
      ),
    );
  }
  const atomCounts: [string, number][] = [
    ["H$_2$O", 3],
    ["CO$_2$", 3],
    ["NH$_3$", 4],
    ["CH$_4$", 5],
    ["H$_2$SO$_4$", 7],
  ];
  for (let i = 0; i < 5; i += 1) {
    const [formula, atoms] = atomCounts[i];
    rows.push(
      make(
        id++,
        "Chemistry",
        "Some Basic Concepts",
        "medium",
        `How many moles of atoms are present in $1\\,\\text{mol}$ of ${formula}?`,
        [`$${atoms}\\,\\text{mol}$`, `$1\\,\\text{mol}$`, `$${atoms + 1}\\,\\text{mol}$`, `$${atoms - 1}\\,\\text{mol}$`],
        0,
        `One molecule of ${formula} contains ${atoms} atoms, so $1\\,\\text{mol}$ contains $${atoms}\\,\\text{mol}$ of atoms.`,
        id,
      ),
    );
  }
  const stpMoles = [0.5, 1, 2, 0.25, 0.1];
  for (let i = 0; i < 5; i += 1) {
    const n = stpMoles[i];
    const volume = n * 22.4;
    rows.push(
      make(
        id++,
        "Chemistry",
        "States of Matter",
        "medium",
        `Find the volume occupied by $${n}\\,\\text{mol}$ of an ideal gas at STP.`,
        [`$${volume}\\,\\text{L}$`, `$${n}\\,\\text{L}$`, `$${volume / 2}\\,\\text{L}$`, `$${22.4}\\,\\text{L}$`],
        0,
        `At STP, $1\\,\\text{mol}$ occupies $22.4\\,\\text{L}$. So volume $= ${n} \\times 22.4 = ${volume}\\,\\text{L}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const moles = 0.5 + 0.5 * i;
    const molarMass = 18;
    const mass = moles * molarMass;
    rows.push(
      make(
        id++,
        "Chemistry",
        "Some Basic Concepts",
        "easy",
        `Find the mass of $${moles}\\,\\text{mol}$ of water. Molar mass of water is $18\\,\\text{g/mol}$.`,
        [`$${mass}\\,\\text{g}$`, `$${moles}\\,\\text{g}$`, `$${mass / 2}\\,\\text{g}$`, `$${18}\\,\\text{g}$`],
        0,
        `Mass $= n \\times M = ${moles} \\times 18 = ${mass}\\,\\text{g}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const ph = 1 + i;
    const h = Math.pow(10, -ph);
    rows.push(
      make(
        id++,
        "Chemistry",
        "Ionic Equilibrium",
        "medium",
        `A strong acid solution has $pH = ${ph}$. Find $[H^+]$.`,
        [`$${h}\\,\\text{M}$`, `$${ph}\\,\\text{M}$`, `$${14 - ph}\\,\\text{M}$`, `$${1 / ph}\\,\\text{M}$`],
        0,
        `$[H^+] = 10^{-pH} = 10^{-${ph}} = ${h}\\,\\text{M}$.`,
        id,
      ),
    );
  }
  return rows;
}

function mathematicsBank() {
  const rows: Question[] = [];
  let id = 2000;
  for (let i = 0; i < 5; i += 1) {
    const b = 2 + i;
    const c = 3 + i;
    rows.push(
      make(
        id++,
        "Mathematics",
        "Quadratic Equations",
        "easy",
        `For the quadratic $x^2 - ${b}x + ${c} = 0$, find the sum of the roots.`,
        [`$${b}$`, `$${c}$`, `$${-b}$`, `$${b + c}$`],
        0,
        `For $ax^2 + bx + c = 0$, sum of roots $= -\\frac{b}{a}$. Here it is $${b}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const b = 2 + i;
    const c = 3 + i;
    rows.push(
      make(
        id++,
        "Mathematics",
        "Quadratic Equations",
        "easy",
        `For the quadratic $x^2 - ${b}x + ${c} = 0$, find the product of the roots.`,
        [`$${c}$`, `$${b}$`, `$${-c}$`, `$${b + c}$`],
        0,
        `Product of roots $= \\frac{c}{a} = ${c}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const n = 2 + i;
    rows.push(
      make(
        id++,
        "Mathematics",
        "Application of Derivatives",
        "medium",
        `Find the derivative of $x^{${n}}$ with respect to $x$.`,
        [`$${n}x^{${n - 1}}$`, `$${n}x^{${n}}$`, `$x^{${n - 1}}$`, `$${n + 1}x^{${n + 1}}$`],
        0,
        `Using the power rule, $\\frac{d}{dx}x^n = nx^{n-1}$, so the derivative is $${n}x^{${n - 1}}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const n = 2 + i;
    rows.push(
      make(
        id++,
        "Mathematics",
        "Integrals",
        "medium",
        `Find $\\int x^{${n}}\\,dx$.`,
        [`$\\frac{x^{${n + 1}}}{${n + 1}} + C$`, `$${n}x^{${n - 1}} + C$`, `$x^{${n + 1}} + C$`, `$\\frac{x^{${n}}}{${n}} + C$`],
        0,
        `$\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C$, so the answer is $\\frac{x^{${n + 1}}}{${n + 1}} + C$.`,
        id,
      ),
    );
  }
  const perm = [
    [5, 2],
    [6, 2],
    [4, 3],
    [7, 1],
    [5, 3],
  ];
  for (let i = 0; i < 5; i += 1) {
    const [n, r] = perm[i];
    let value = 1;
    for (let k = 0; k < r; k += 1) value *= n - k;
    rows.push(
      make(
        id++,
        "Mathematics",
        "Permutations & Combinations",
        "medium",
        `Find $^{${n}}P_{${r}}$.`,
        [`$${value}$`, `$${n * r}$`, `$${n + r}$`, `$${value / 2}$`],
        0,
        `$^{n}P_r = \\frac{n!}{(n-r)!}$. Here $^{${n}}P_{${r}} = ${value}$.`,
        id,
      ),
    );
  }
  const comb = [
    [5, 2],
    [6, 2],
    [4, 3],
    [7, 1],
    [5, 3],
  ];
  for (let i = 0; i < 5; i += 1) {
    const [n, r] = comb[i];
    const fact = (value: number): number => (value <= 1 ? 1 : value * fact(value - 1));
    const value = fact(n) / (fact(r) * fact(n - r));
    rows.push(
      make(
        id++,
        "Mathematics",
        "Permutations & Combinations",
        "medium",
        `Find $^{${n}}C_{${r}}$.`,
        [`$${value}$`, `$${n * r}$`, `$${value * 2}$`, `$${n + r}$`],
        0,
        `$^{n}C_r = \\frac{n!}{r!(n-r)!} = ${value}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const a = 2 + i;
    const d = 3 + i;
    const n = 6 + i;
    const term = a + (n - 1) * d;
    rows.push(
      make(
        id++,
        "Mathematics",
        "Sequences & Series",
        "easy",
        `An arithmetic progression has first term $${a}$ and common difference $${d}$. Find its ${n}th term.`,
        [`$${term}$`, `$${a + n * d}$`, `$${a + (n + 1) * d}$`, `$${a * d * n}$`],
        0,
        `$a_n = a + (n-1)d = ${a} + ${n - 1} \\times ${d} = ${term}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const a = 2 + i;
    const r = 2;
    const n = 4 + i;
    const term = a * Math.pow(r, n - 1);
    rows.push(
      make(
        id++,
        "Mathematics",
        "Sequences & Series",
        "medium",
        `A geometric progression has first term $${a}$ and common ratio $2$. Find its ${n}th term.`,
        [`$${term}$`, `$${a * r * n}$`, `$${a * n}$`, `$${term / 2}$`],
        0,
        `$a_n = ar^{n-1} = ${a} \\times 2^{${n - 1}} = ${term}$.`,
        id,
      ),
    );
  }
  const points = [
    [1, 2, 3, 4],
    [2, 3, 4, 5],
    [0, 0, 3, 4],
    [1, 1, 5, 5],
    [-1, 2, 3, 6],
  ];
  for (let i = 0; i < 5; i += 1) {
    const [x1, y1, x2, y2] = points[i];
    const slope = (y2 - y1) / (x2 - x1);
    rows.push(
      make(
        id++,
        "Mathematics",
        "Straight Lines",
        "easy",
        `Find the slope of the line passing through $(${x1}, ${y1})$ and $(${x2}, ${y2})$.`,
        [`$${slope}$`, `$${(x2 - x1) / (y2 - y1)}$`, `$${y2 + y1}$`, `$${x2 + x1}$`],
        0,
        `$m = \\frac{y_2-y_1}{x_2-x_1} = \\frac{${y2}-${y1}}{${x2}-${x1}} = ${slope}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const [x1, y1, x2, y2] = points[i];
    const distance = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    rows.push(
      make(
        id++,
        "Mathematics",
        "Straight Lines",
        "easy",
        `Find the distance between $(${x1}, ${y1})$ and $(${x2}, ${y2})$.`,
        [`$${distance}$`, `$${Math.abs(x2 - x1) + Math.abs(y2 - y1)}$`, `$${distance * 2}$`, `$${distance / 2}$`],
        0,
        `$d = \\sqrt{(x_2-x_1)^2 + (y_2-y_1)^2} = ${distance}$.`,
        id,
      ),
    );
  }
  const matrices = [
    [2, 3, 1, 4],
    [1, 2, 3, 4],
    [5, 1, 2, 3],
    [2, 0, 1, 3],
    [4, 2, 1, 5],
  ];
  for (let i = 0; i < 5; i += 1) {
    const [a, b, c, d] = matrices[i];
    const det = a * d - b * c;
    rows.push(
      make(
        id++,
        "Mathematics",
        "Matrices & Determinants",
        "easy",
        `Find the determinant of $\\begin{pmatrix}${a} & ${b}\\\\ ${c} & ${d}\\end{pmatrix}$.`,
        [`$${det}$`, `$${a * d + b * c}$`, `$${a + b + c + d}$`, `$${det + 2}$`],
        0,
        `For $\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}$, determinant $= ad-bc = ${a}\\cdot${d} - ${b}\\cdot${c} = ${det}$.`,
        id,
      ),
    );
  }
  for (let i = 0; i < 5; i += 1) {
    const a = 2 + i;
    const value = 2 * a;
    rows.push(
      make(
        id++,
        "Mathematics",
        "Limits",
        "medium",
        `Evaluate $\\lim_{x \\to ${a}} \\frac{x^2 - ${a * a}}{x - ${a}}$.`,
        [`$${value}$`, `$${a}$`, `$${a * a}$`, `$${1}$`],
        0,
        `Factor: $\\frac{(x-${a})(x+${a})}{x-${a}} = x+${a}$. As $x \\to ${a}$, limit is $${value}$.`,
        id,
      ),
    );
  }
  const probability = [
    [1, 2],
    [1, 4],
    [3, 4],
    [2, 5],
    [5, 6],
  ];
  for (let i = 0; i < 5; i += 1) {
    const [favourable, total] = probability[i];
    const value = favourable / total;
    rows.push(
      make(
        id++,
        "Mathematics",
        "Probability",
        "easy",
        `An event has ${favourable} favourable outcomes out of ${total} equally likely outcomes. Find its probability.`,
        [`$${value}$`, `$${total / favourable}$`, `$${favourable + total}$`, `$${1 - value}$`],
        0,
        `$P = \\frac{\\text{favourable}}{\\text{total}} = \\frac{${favourable}}{${total}} = ${value}$.`,
        id,
      ),
    );
  }
  const means = [
    [2, 4, 6],
    [1, 2, 3, 4],
    [5, 10, 15],
    [2, 4, 8, 10],
    [3, 6, 9, 12],
  ];
  for (let i = 0; i < 5; i += 1) {
    const values = means[i];
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
    rows.push(
      make(
        id++,
        "Mathematics",
        "Statistics",
        "easy",
        `Find the mean of ${values.join(", ")}.`,
        [`$${mean}$`, `$${values.reduce((sum, value) => sum + value, 0)}$`, `$${mean * 2}$`, `$${values.length}$`],
        0,
        `Mean $= \\frac{\\text{sum}}{\\text{count}} = \\frac{${values.reduce((sum, value) => sum + value, 0)}}{${values.length}} = ${mean}$.`,
        id,
      ),
    );
  }
  const trig = [
    ["\\sin 30^\\circ", "1/2"],
    ["\\cos 60^\\circ", "1/2"],
    ["\\sin 45^\\circ", "\\sqrt{2}/2"],
    ["\\tan 45^\\circ", "1"],
    ["\\cos 0^\\circ", "1"],
  ];
  for (let i = 0; i < 5; i += 1) {
    const [expression, answer] = trig[i];
    rows.push(
      make(
        id++,
        "Mathematics",
        "Trigonometry",
        "easy",
        `Find the value of $${expression}$.`,
        [`$${answer}$`, `$0$`, `$\\sqrt{3}/2$`, `$2$`],
        0,
        `Using standard trigonometric values, $${expression} = ${answer}$.`,
        id,
      ),
    );
  }
  const logs = [
    ["\\log_2 8", "3"],
    ["\\log_{10} 100", "2"],
    ["\\log_3 27", "3"],
    ["\\log_5 25", "2"],
    ["\\log_2 16", "4"],
  ];
  for (let i = 0; i < 5; i += 1) {
    const [expression, answer] = logs[i];
    rows.push(
      make(
        id++,
        "Mathematics",
        "Sets, Relations & Functions",
        "easy",
        `Find the value of $${expression}$.`,
        [`$${answer}$`, `$${Number(answer) + 1}$`, `$${Number(answer) - 1}$`, `$${Number(answer) * 2}$`],
        0,
        `$${expression} = ${answer}$ because the base raised to this power gives the argument.`,
        id,
      ),
    );
  }
  const moduli = [
    [3, 4],
    [5, 12],
    [6, 8],
    [1, 1],
    [8, 15],
  ];
  for (let i = 0; i < 5; i += 1) {
    const [a, b] = moduli[i];
    const value = Math.sqrt(a * a + b * b);
    rows.push(
      make(
        id++,
        "Mathematics",
        "Complex Numbers",
        "medium",
        `Find the modulus of $${a} + ${b}i$.`,
        [`$${value}$`, `$${a + b}$`, `$${a * b}$`, `$${value * 2}$`],
        0,
        `$|a+bi| = \\sqrt{a^2+b^2} = \\sqrt{${a}^2+${b}^2} = ${value}$.`,
        id,
      ),
    );
  }
  return rows;
}

function biologyBank() {
  const facts: [string, string[], number, string, string][] = [
    ["Which organelle is called the powerhouse of the cell?", ["Mitochondria", "Ribosome", "Nucleus", "Golgi body"], 0, "Mitochondria produce most of the cell's ATP.", "Cell Biology"],
    ["What is the basic structural and functional unit of life?", ["Cell", "Tissue", "Organ", "Organ system"], 0, "All living organisms are made of cells.", "Cell Biology"],
    ["Who proposed the double-helix model of DNA?", ["Watson and Crick", "Mendel and Darwin", "Pasteur and Koch", "Hooke and Leeuwenhoek"], 0, "Watson and Crick proposed the DNA double helix in 1953.", "Molecular Basis of Inheritance"],
    ["Which blood group is called the universal donor?", ["O negative", "AB positive", "A positive", "B negative"], 0, "O negative red cells lack A, B and Rh antigens.", "Body Fluids & Circulation"],
    ["Which pigment is mainly responsible for photosynthesis?", ["Chlorophyll", "Haemoglobin", "Melanin", "Carotene"], 0, "Chlorophyll absorbs light energy for photosynthesis.", "Plant Physiology"],
    ["Which is the largest gland in the human body?", ["Liver", "Pancreas", "Thyroid", "Salivary gland"], 0, "The liver is the largest gland.", "Digestion & Absorption"],
    ["What is the functional unit of the kidney?", ["Nephron", "Neuron", "Alveolus", "Villus"], 0, "Each kidney contains many nephrons.", "Excretion"],
    ["Which gland is called the master gland?", ["Pituitary", "Thyroid", "Adrenal", "Pancreas"], 0, "The pituitary controls several other endocrine glands.", "Neural Control"],
    ["Which molecule stores genetic information in most organisms?", ["DNA", "ATP", "Protein", "Glucose"], 0, "DNA carries hereditary information.", "Molecular Basis of Inheritance"],
    ["Mendel performed his classic experiments on which plant?", ["Pea", "Rice", "Maize", "Wheat"], 0, "Mendel used garden pea plants.", "Genetics"],
    ["How many chromosomes are present in a normal human body cell?", ["46", "23", "44", "48"], 0, "Humans have 23 pairs, or 46 chromosomes.", "Cell Biology"],
    ["Which is the male gamete in humans?", ["Sperm", "Ovum", "Zygote", "Embryo"], 0, "Sperm is the male gamete.", "Human Reproduction"],
    ["Where does fertilisation normally occur in humans?", ["Fallopian tube", "Uterus", "Ovary", "Cervix"], 0, "Fertilisation usually occurs in the fallopian tube.", "Human Reproduction"],
    ["Which hormone lowers blood glucose?", ["Insulin", "Glucagon", "Adrenaline", "Thyroxine"], 0, "Insulin promotes glucose uptake.", "Human Physiology"],
    ["What is the average lifespan of a human red blood cell?", ["120 days", "10 days", "30 days", "1 year"], 0, "Red blood cells survive about 120 days.", "Body Fluids & Circulation"],
    ["Which is the largest organ of the human body?", ["Skin", "Liver", "Lung", "Brain"], 0, "The skin is the largest organ.", "Human Physiology"],
    ["Deficiency of vitamin C causes which disease?", ["Scurvy", "Rickets", "Beriberi", "Night blindness"], 0, "Vitamin C deficiency causes scurvy.", "Human Physiology"],
    ["Deficiency of vitamin D causes which disease?", ["Rickets", "Scurvy", "Anaemia", "Goitre"], 0, "Vitamin D deficiency affects bone mineralisation.", "Human Physiology"],
    ["Which mineral is essential for haemoglobin?", ["Iron", "Calcium", "Iodine", "Potassium"], 0, "Haemoglobin contains iron.", "Body Fluids & Circulation"],
    ["Which cell organelle synthesises proteins?", ["Ribosome", "Lysosome", "Mitochondrion", "Vacuole"], 0, "Ribosomes are the site of protein synthesis.", "Cell Biology"],
    ["What is the cell wall of plant cells mainly made of?", ["Cellulose", "Chitin", "Peptidoglycan", "Protein"], 0, "Plant cell walls are mainly cellulose.", "Cell Biology"],
    ["Which molecule is called the energy currency of the cell?", ["ATP", "DNA", "RNA", "NADPH"], 0, "ATP transfers energy within cells.", "Cell Biology"],
    ["Enzymes are best described as what?", ["Biological catalysts", "Hormones", "Vitamins", "Minerals"], 0, "Enzymes speed up biochemical reactions.", "Biomolecules"],
    ["How many chambers does the human heart have?", ["4", "2", "3", "5"], 0, "The human heart has two atria and two ventricles.", "Body Fluids & Circulation"],
    ["Which is the largest artery in the human body?", ["Aorta", "Pulmonary artery", "Carotid artery", "Femoral artery"], 0, "The aorta carries blood from the left ventricle.", "Body Fluids & Circulation"],
    ["Which muscle helps in breathing?", ["Diaphragm", "Biceps", "Deltoid", "Hamstring"], 0, "The diaphragm contracts during inhalation.", "Respiration"],
    ["Where does most nutrient absorption occur?", ["Small intestine", "Stomach", "Large intestine", "Oesophagus"], 0, "Villi of the small intestine absorb nutrients.", "Digestion & Absorption"],
    ["Which organ produces bile?", ["Liver", "Gall bladder", "Pancreas", "Stomach"], 0, "The liver produces bile; the gall bladder stores it.", "Digestion & Absorption"],
    ["Which bacterium fixes nitrogen in legume roots?", ["Rhizobium", "E. coli", "Lactobacillus", "Streptococcus"], 0, "Rhizobium forms nitrogen-fixing root nodules.", "Microbes & Human Welfare"],
    ["Which organism causes malaria?", ["Plasmodium", "Vibrio", "Mycobacterium", "HIV"], 0, "Plasmodium species cause malaria.", "Microbes & Human Welfare"],
    ["Which organism causes tuberculosis?", ["Mycobacterium tuberculosis", "Plasmodium", "HIV", "Rhizobium"], 0, "Tuberculosis is caused by Mycobacterium tuberculosis.", "Microbes & Human Welfare"],
    ["Which virus causes AIDS?", ["HIV", "Influenza", "Dengue", "Polio"], 0, "HIV attacks helper T cells.", "Microbes & Human Welfare"],
    ["What is the main function of xylem?", ["Water transport", "Food transport", "Gas exchange", "Hormone transport"], 0, "Xylem conducts water and minerals upward.", "Plant Physiology"],
    ["What is the main function of phloem?", ["Food transport", "Water transport", "Support", "Photosynthesis"], 0, "Phloem transports sugars.", "Plant Physiology"],
    ["Which process loses water vapour through stomata?", ["Transpiration", "Respiration", "Digestion", "Translocation"], 0, "Transpiration is water loss as vapour.", "Plant Physiology"],
    ["What is the primary source of energy in an ecosystem?", ["Sunlight", "Soil", "Water", "Oxygen"], 0, "Producers capture sunlight.", "Ecology"],
    ["Which layer contains the ozone layer?", ["Stratosphere", "Troposphere", "Mesosphere", "Exosphere"], 0, "Ozone is concentrated in the stratosphere.", "Ecology"],
    ["Which gas is a major greenhouse gas?", ["Carbon dioxide", "Oxygen", "Nitrogen", "Argon"], 0, "Carbon dioxide traps heat.", "Ecology"],
    ["What does binomial nomenclature use?", ["Genus and species", "Family and order", "Class and phylum", "Kingdom and domain"], 0, "Scientific names have genus and species.", "Diversity in Living World"],
    ["Who proposed natural selection?", ["Charles Darwin", "Gregor Mendel", "Louis Pasteur", "Robert Hooke"], 0, "Darwin proposed natural selection.", "Evolution"],
    ["DNA replication is described as what?", ["Semi-conservative", "Conservative", "Dispersive", "Random"], 0, "Each new DNA molecule keeps one parental strand.", "Molecular Basis of Inheritance"],
    ["Which process makes RNA from DNA?", ["Transcription", "Translation", "Replication", "Mutation"], 0, "Transcription produces RNA.", "Molecular Basis of Inheritance"],
    ["Which process makes protein from RNA?", ["Translation", "Transcription", "Replication", "Splicing"], 0, "Ribosomes translate mRNA into protein.", "Molecular Basis of Inheritance"],
    ["How many amino acids commonly build human proteins?", ["20", "10", "30", "64"], 0, "Twenty standard amino acids are used.", "Biomolecules"],
    ["Meiosis produces which type of cells?", ["Gametes", "Skin cells", "Muscle cells", "Nerve cells"], 0, "Meiosis produces haploid gametes.", "Cell Biology"],
    ["Mitosis mainly produces which type of cells?", ["Body cells", "Gametes", "Spores only", "Red blood cells only"], 0, "Mitosis produces genetically similar body cells.", "Cell Biology"],
    ["What is the main function of the placenta?", ["Exchange between mother and foetus", "Produce sperm", "Store urine", "Digest food"], 0, "The placenta exchanges gases and nutrients.", "Human Reproduction"],
    ["Which hormone is mainly produced by the testes?", ["Testosterone", "Oestrogen", "Insulin", "Thyroxine"], 0, "Testosterone is the main male sex hormone.", "Human Reproduction"],
    ["Which hormone is mainly produced by the ovaries?", ["Oestrogen", "Testosterone", "Adrenaline", "Insulin"], 0, "Oestrogen is the main female sex hormone.", "Human Reproduction"],
    ["Which gland secretes adrenaline?", ["Adrenal gland", "Thyroid", "Pancreas", "Pituitary"], 0, "The adrenal medulla secretes adrenaline.", "Neural Control"],
    ["Which hormone is deficient in diabetes mellitus?", ["Insulin", "Thyroxine", "Adrenaline", "Oestrogen"], 0, "Diabetes mellitus involves insulin deficiency or resistance.", "Human Physiology"],
    ["Which blood cells help in clotting?", ["Platelets", "Red blood cells", "White blood cells", "Plasma cells"], 0, "Platelets are essential for clotting.", "Body Fluids & Circulation"],
  ];
  return facts.map(([prompt, options, answer, explanation, topic], index) =>
    make(3000 + index, "Biology", topic, index % 5 === 0 ? "hard" : index % 2 === 0 ? "medium" : "easy", prompt, options, answer, explanation, index),
  );
}

function generalBank() {
  const facts: [string, string[], number, string, string][] = [
    ["What is the capital of India?", ["New Delhi", "Mumbai", "Kolkata", "Chennai"], 0, "New Delhi is the capital of India.", "General Knowledge"],
    ["Which is the largest ocean on Earth?", ["Pacific Ocean", "Atlantic Ocean", "Indian Ocean", "Arctic Ocean"], 0, "The Pacific is the largest ocean.", "General Knowledge"],
    ["Which is the national animal of India?", ["Tiger", "Lion", "Elephant", "Peacock"], 0, "The tiger is India's national animal.", "General Knowledge"],
    ["Which is the national bird of India?", ["Peacock", "Parrot", "Eagle", "Sparrow"], 0, "The peacock is India's national bird.", "General Knowledge"],
    ["What is the currency of Japan?", ["Yen", "Won", "Yuan", "Dollar"], 0, "Japan uses the yen as its official currency.", "General Knowledge"],
    ["Which planet is known as the Red Planet?", ["Mars", "Venus", "Jupiter", "Mercury"], 0, "Iron oxide gives Mars its red colour.", "General Knowledge"],
    ["Which is the largest hot desert in the world?", ["Sahara", "Gobi", "Thar", "Kalahari"], 0, "The Sahara is the largest hot desert.", "General Knowledge"],
    ["What is the smallest prime number?", ["2", "1", "3", "0"], 0, "2 is the smallest prime number.", "Quantitative Aptitude"],
    ["At sea level, water boils at what temperature?", ["100 degrees Celsius", "90 degrees Celsius", "110 degrees Celsius", "80 degrees Celsius"], 0, "At standard pressure water boils at 100 degrees Celsius.", "General Knowledge"],
    ["The speed of light is approximately what?", ["3 x 10^8 m/s", "3 x 10^6 m/s", "3 x 10^5 m/s", "3 x 10^10 m/s"], 0, "Light travels at about 3 x 10^8 m/s in vacuum.", "General Knowledge"],
    ["What comes next: 2, 4, 8, 16, ...?", ["32", "24", "20", "18"], 0, "Each term doubles, so the next term is 32.", "Logical Reasoning"],
    ["Which one is the odd one out?", ["Circle", "Square", "Triangle", "Cube"], 0, "Cube is three-dimensional; the others are plane figures.", "Logical Reasoning"],
    ["If all roses are flowers and all flowers need water, then roses need what?", ["Water", "Sun only", "Nothing", "Soil only"], 0, "The conclusion follows from the two statements.", "Logical Reasoning"],
    ["A man walks 3 km north, then 4 km east. How far is he from the start?", ["5 km", "7 km", "1 km", "4 km"], 0, "Use Pythagoras: sqrt(3^2 + 4^2) = 5 km.", "Logical Reasoning"],
    ["If CAT is coded as DBU, how is DOG coded?", ["EPH", "EOH", "DPH", "FQI"], 0, "Each letter moves one step forward.", "Logical Reasoning"],
    ["A is the father of B. B is the sister of C. How is A related to C?", ["Father", "Brother", "Uncle", "Son"], 0, "A is the father of both B and C.", "Logical Reasoning"],
    ["What comes next: 1, 4, 9, 16, ...?", ["25", "20", "24", "30"], 0, "These are perfect squares.", "Logical Reasoning"],
    ["Book is to reading as fork is to what?", ["Eating", "Writing", "Drawing", "Running"], 0, "A fork is used for eating, just as a book is used for reading.", "Logical Reasoning"],
    ["If today is Monday, what day will it be after 10 days?", ["Thursday", "Wednesday", "Friday", "Tuesday"], 0, "10 days after Monday is Thursday.", "Logical Reasoning"],
    ["Five students sit in a row. P is left of Q and R is right of Q. Who is in the middle?", ["Q", "P", "R", "Cannot say"], 0, "Q is between P and R.", "Logical Reasoning"],
    ["What is 15% of 200?", ["30", "15", "20", "25"], 0, "15% of 200 = 0.15 x 200 = 30.", "Quantitative Aptitude"],
    ["Find the average of 10, 20 and 30.", ["20", "15", "25", "30"], 0, "Average = (10 + 20 + 30) / 3 = 20.", "Quantitative Aptitude"],
    ["Find the simple interest on 1000 at 10% per year for 2 years.", ["200", "100", "220", "150"], 0, "SI = P x R x T / 100 = 1000 x 10 x 2 / 100 = 200.", "Quantitative Aptitude"],
    ["An item bought for 100 is sold for 120. Find the profit percentage.", ["20%", "10%", "25%", "15%"], 0, "Profit = 20 on cost 100, so profit is 20%.", "Quantitative Aptitude"],
    ["Simplify the ratio 15:25.", ["3:5", "5:3", "2:3", "3:4"], 0, "Divide both terms by 5.", "Quantitative Aptitude"],
    ["If 5 workers finish a job in 10 days, how long will 10 workers take at the same rate?", ["5 days", "10 days", "20 days", "2 days"], 0, "Double the workers, half the time.", "Quantitative Aptitude"],
    ["A car travels 120 km in 2 hours. Find its average speed.", ["60 km/h", "50 km/h", "80 km/h", "40 km/h"], 0, "Speed = distance / time = 120 / 2 = 60 km/h.", "Quantitative Aptitude"],
    ["Find the LCM of 4 and 6.", ["12", "24", "6", "18"], 0, "The least common multiple of 4 and 6 is 12.", "Quantitative Aptitude"],
    ["Find the HCF of 18 and 24.", ["6", "12", "3", "8"], 0, "The highest common factor of 18 and 24 is 6.", "Quantitative Aptitude"],
    ["Choose the synonym of 'rapid'.", ["Fast", "Slow", "Late", "Heavy"], 0, "Rapid means fast or quick in movement.", "English Language"],
    ["Choose the antonym of 'ancient'.", ["Modern", "Old", "Historic", "Past"], 0, "Ancient is the opposite of modern.", "English Language"],
    ["Which spelling is correct?", ["Receive", "Recieve", "Receeve", "Receve"], 0, "The correct spelling is receive.", "English Language"],
    ["Choose the correct article: ___ apple a day keeps the doctor away.", ["An", "A", "The", "No article"], 0, "Use 'an' before a vowel sound.", "English Language"],
    ["Choose the correct preposition: She is good ___ mathematics.", ["at", "in", "on", "for"], 0, "The correct phrase is 'good at'.", "English Language"],
    ["Choose the correct verb form: He ___ to school every day.", ["goes", "go", "going", "gone"], 0, "Third-person singular takes 'goes'.", "English Language"],
    ["What does the idiom 'break the ice' mean?", ["Start a conversation", "Break something", "Feel cold", "Stop talking"], 0, "It means to start a conversation in a social setting.", "English Language"],
    ["Change to passive: The teacher explains the lesson.", ["The lesson is explained by the teacher.", "The lesson explained the teacher.", "The teacher is explained.", "The lesson explains the teacher."], 0, "The object becomes the subject in passive voice.", "English Language"],
    ["Change to indirect speech: He said, 'I am tired.'", ["He said that he was tired.", "He said that I am tired.", "He says he is tired.", "He said he is tired."], 0, "The present tense shifts to past in indirect speech.", "English Language"],
    ["Choose the correctly punctuated sentence.", ["Let's eat, Grandma.", "Lets eat Grandma.", "Let's eat Grandma", "Lets' eat, Grandma."], 0, "The comma changes the meaning and the apostrophe is needed in let's.", "English Language"],
  ];
  return facts.map(([prompt, options, answer, explanation, topic], index) =>
    make(4000 + index, "General", topic, index % 4 === 0 ? "medium" : "easy", prompt, options, answer, explanation, index),
  );
}

export const examBankQuestions: Question[] = [
  ...physicsBank(),
  ...chemistryBank(),
  ...mathematicsBank(),
  ...biologyBank(),
  ...generalBank(),
];
