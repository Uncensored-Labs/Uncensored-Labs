import type { InferenceResource } from "./domain/types";

type Searchable = Pick<InferenceResource, "displayName" | "providerName" | "providerModelId" | "capabilities">;

export function searchModels<T extends Searchable>(models: T[], query: string): T[] {
  const terms = query.trim().toLowerCase().split(/\s+/);
  if (!terms[0]) return models.slice(0, 8);
  const results: T[] = [];
  for (const model of models) {
    const text = [model.displayName, model.providerName, model.providerModelId, ...model.capabilities]
      .join(" ").toLowerCase();
    if (terms.every(term => text.includes(term))) results.push(model);
    if (results.length === 12) break;
  }
  return results;
}

export function comparisonSlugs(values: string[]) {
  return [...new Set(values.map(value => value.trim()).filter(Boolean))].slice(0, 3);
}
