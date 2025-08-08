export interface ConditionScore {
  condition: string;
  probability: number; // 0..1
}

export interface ProductLike {
  _id: string;
  name: string;
  tags?: string[];
  category?: string;
  description?: string;
}

export interface ScoredRecommendation<
  TProduct extends ProductLike = ProductLike
> {
  product: TProduct;
  score: number; // 0..1
  matchedTags: string[];
  contributingConditions: { condition: string; probability: number }[];
}

const CONDITION_SYNONYMS: Record<string, string[]> = {
  // canonical condition -> synonyms/product tag equivalents
  Hyperpigmentation: ["Dark Spots", "Uneven Skin Tone", "Dark spots"],
  Acne: ["Acne", "Blackheads", "Whiteheads", "Bumpy Texture"],
  "Oily skin": ["Oily skin", "Enlarged Pores", "Shiny"],
  "Dry skin": ["Dry skin", "Dehydrated Skin", "Tight", "Flaky"],
  "Sensitive skin": ["Sensitive skin", "Redness", "Itchy Skin"],
  Wrinkles: ["Wrinkles", "Fine Lines"],
};

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

function expandConditions(
  conditions: ConditionScore[]
): Array<{ synonym: string; source: ConditionScore }> {
  const expanded: Array<{ synonym: string; source: ConditionScore }> = [];
  for (const cs of conditions) {
    const synonyms = CONDITION_SYNONYMS[cs.condition] || [cs.condition];
    for (const syn of synonyms) {
      expanded.push({ synonym: normalize(syn), source: cs });
    }
  }
  return expanded;
}

export function scoreProducts<TProduct extends ProductLike = ProductLike>(
  products: TProduct[],
  conditionScores: ConditionScore[],
  options?: { minScore?: number }
): ScoredRecommendation<TProduct>[] {
  const expanded = expandConditions(conditionScores);
  const minScore = options?.minScore ?? 0.05;

  const results: ScoredRecommendation<TProduct>[] = [];

  for (const product of products) {
    const productTags = (product.tags || []).map(normalize);
    if (productTags.length === 0) continue;

    let score = 0;
    const matchedTags: string[] = [];
    const contributingConditionsMap = new Map<string, number>();

    for (const tag of productTags) {
      for (const { synonym, source } of expanded) {
        if (tag === normalize(synonym)) {
          if (!matchedTags.includes(synonym)) matchedTags.push(synonym);
          const prev = contributingConditionsMap.get(source.condition) || 0;
          contributingConditionsMap.set(
            source.condition,
            Math.max(prev, source.probability)
          );
        }
      }
    }

    // Aggregate score as sum of top contributing probabilities, capped at 1
    const contributingConditions = Array.from(
      contributingConditionsMap.entries()
    )
      .map(([condition, probability]) => ({ condition, probability }))
      .sort((a, b) => b.probability - a.probability);

    score = contributingConditions.reduce((sum, c) => sum + c.probability, 0);
    score = Math.min(1, score);

    if (score >= minScore && matchedTags.length > 0) {
      results.push({ product, score, matchedTags, contributingConditions });
    }
  }

  return results.sort((a, b) => b.score - a.score);
}
