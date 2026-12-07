import type { Language } from "@/lib/i18n/languages";

export interface MentalMathProblem {
  prompt: string;
  steps: string[];
  answer: [numerator: number, denominator: number];
  format?: "decimal" | "fraction";
}

export function multiplyByParts(a: number, b: number): MentalMathProblem {
  const parts = [Math.floor(b / 100) * 100, Math.floor(b / 10) % 10 * 10, b % 10].filter(Boolean);
  const products = parts.map((part) => a * part);
  return {
    prompt: `${a} × ${b}`,
    steps: [`${b} = ${parts.join(" + ")}`, ...parts.map((part, index) => `${a} × ${part} = ${products[index]}`), `${products.join(" + ")} = ${a * b}`],
    answer: [a * b, 1],
  };
}

export function divideByFive(a: number): MentalMathProblem {
  return {
    prompt: `${a} ÷ 5`,
    steps: [`${a} ÷ 5 = (${a} × 2) ÷ (5 × 2)`, `${a} × 2 = ${a * 2}`, `${a * 2} ÷ 10 = ${a / 5}`],
    answer: [a, 5],
    format: a % 5 === 0 ? undefined : "decimal",
  };
}

export function divideByFactors(quotient: number, a: number, b: number): MentalMathProblem {
  const dividend = quotient * a * b;
  return {
    prompt: `${dividend} ÷ ${a * b}`,
    steps: [`${a * b} = ${a} × ${b}`, `${dividend} ÷ ${a} = ${quotient * b}`, `${quotient * b} ÷ ${b} = ${quotient}`],
    answer: [quotient, 1],
  };
}

export function addByRounding(a: number, b: number): MentalMathProblem {
  const round = Math.ceil(b / 10) * 10;
  const extra = round - b;
  return {
    prompt: `${a} + ${b}`,
    steps: [`${b} = ${round} − ${extra}`, `${a} + ${round} = ${a + round}`, `${a + round} − ${extra} = ${a + b}`],
    answer: [a + b, 1],
  };
}

export function multiplyDecimals(a: number, b: number, places: 1 | 2): MentalMathProblem {
  const firstScale = 10 ** places;
  const productScale = firstScale * 10;
  const first = (a / firstScale).toFixed(places);
  const second = (b / 10).toFixed(1);
  return {
    prompt: `${first} × ${second}`,
    steps: [`${first} = ${a} ÷ ${firstScale}; ${second} = ${b} ÷ 10`, `${a} × ${b} = ${a * b}`, `${a * b} ÷ ${productScale} = ${(a * b / productScale).toFixed(places + 1)}`],
    answer: [a * b, productScale],
    format: "decimal",
  };
}

function gcd(a: number, b: number): number {
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}

export function fractions(a: number, b: number, c: number, d: number, operator: "+" | "−" | "×" | "÷"): MentalMathProblem {
  const first = `${a}/${b}`;
  const second = `${c}/${d}`;
  const prompt = `${first} ${operator} ${second}`;
  const commonDenominator = operator === "+" || operator === "−";
  const denominator = commonDenominator ? b * d / gcd(b, d) : operator === "÷" ? b * c : b * d;
  const left = commonDenominator ? a * (denominator / b) : a;
  const right = commonDenominator ? c * (denominator / d) : operator === "÷" ? d : c;
  const numerator = operator === "+" ? left + right : operator === "−" ? left - right : left * right;
  const divisor = gcd(numerator, denominator);
  const answer: MentalMathProblem["answer"] = [numerator / divisor, denominator / divisor];
  const steps = commonDenominator
    ? [`${first} = ${left}/${denominator}; ${second} = ${right}/${denominator}`, `(${left} ${operator} ${right})/${denominator} = ${numerator}/${denominator}`]
    : [operator === "÷" ? `${prompt} = ${first} × ${d}/${c}` : `${prompt} = (${a} × ${c})/(${b} × ${d})`, `${first} × ${right}/${operator === "÷" ? c : d} = ${numerator}/${denominator}`];
  if (answer[1] !== denominator) steps.push(`${numerator}/${denominator} = ${answer[0]}/${answer[1]}`);
  return { prompt, steps, answer, format: "fraction" };
}

export function localizeMath(value: string, language: Language) {
  return language === "id" ? value.replaceAll(".", ",") : value;
}

export function checkMentalMathAnswer(input: string, problem: MentalMathProblem): boolean | null {
  const value = input.trim();
  if (value.length > 32) return null;
  const fraction = /^(\d+)\s*\/\s*(\d+)$/.exec(value);
  const decimal = /^(\d+)(?:[.,](\d+))?$/.exec(value);
  const [numerator, denominator] = problem.answer;

  if (problem.format === "fraction" && fraction && BigInt(fraction[2]) > BigInt(0)) {
    return BigInt(fraction[1]) * BigInt(denominator) === BigInt(numerator) * BigInt(fraction[2]);
  }
  if (!decimal || (problem.format !== "decimal" && decimal[2])) return null;
  const places = decimal[2] ?? "";
  return BigInt(decimal[1] + places) * BigInt(denominator) === BigInt(numerator) * BigInt(10) ** BigInt(places.length);
}

export function makePracticeSet(pool: MentalMathProblem[], previous: MentalMathProblem[]) {
  const available = pool.filter((problem) => !previous.some(({ prompt }) => prompt === problem.prompt));
  return Array.from({ length: Math.min(5, available.length) }, () => {
    const index = Math.floor(Math.random() * available.length);
    return available.splice(index, 1)[0];
  });
}
