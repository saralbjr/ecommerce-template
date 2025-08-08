import { quizQuestions } from "@/types/bayes";

export function inferSkinConditions(answers: { [questionId: string]: string }) {
  // Collect all possible conditions
  const allConditions = new Set<string>();
  quizQuestions.forEach((q) =>
    Object.values(q.mapping).forEach((map) =>
      Object.keys(map).forEach((cond) => allConditions.add(cond))
    )
  );
  // Initialize priors (uniform)
  const priors: { [condition: string]: number } = {};
  allConditions.forEach((cond) => (priors[cond] = 0.5));

  // Update probabilities based on answers
  Object.entries(answers).forEach(([qid, answer]) => {
    const q = quizQuestions.find((q) => q.id === qid);
    if (!q) return;
    const mapping = q.mapping[answer];
    if (!mapping) return;
    Object.entries(mapping).forEach(([cond, prob]) => {
      priors[cond] *= prob;
    });
  });

  // Normalize
  const total = Object.values(priors).reduce((a, b) => a + b, 0);
  Object.keys(priors).forEach((cond) => (priors[cond] /= total));

  // Return sorted conditions
  return Object.entries(priors)
    .sort((a, b) => b[1] - a[1])
    .map(([condition, probability]) => ({ condition, probability }));
}
