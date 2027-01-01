import type { QuickTest } from "../../content/persona-quick-tests";

// Rotate topics between questions. Keep direction attached to the original item.
export function questionsFor({ themes }: QuickTest) {
  return [0, 1, 2, 3].flatMap(round => themes.map((theme, index) => {
    const item = (round + index) % 4;
    return { text: theme.items[item], topic: index, reverse: item % 2 === 1 };
  }));
}

export function reflectionsFor(test: QuickTest, answers: number[]) {
  const questions = questionsFor(test);
  if (answers.length !== questions.length) throw new Error("Incomplete quick test");
  const totals = test.themes.map(() => 0);
  questions.forEach(({ topic, reverse }, i) => {
    const answer = answers[i];
    if (!Number.isInteger(answer) || answer < 0 || answer > 4) throw new Error("Invalid choice");
    totals[topic] += reverse ? 2 - answer : answer - 2;
  });
  // An editorial choice of reading prompts, with a central band for mixed answers.
  return test.themes.map(({ name, reflections }, i) => ({
    name, text: reflections[totals[i] < -1 ? 0 : totals[i] > 1 ? 2 : 1],
  }));
}
