import { expect, it } from "vitest";
import { comparisonSlugs, searchModels } from "./model-selection";

const models = Array.from({ length: 15 }, (_, i) => ({
  displayName: "Model " + i, providerName: "North", providerModelId: "id/" + i,
  capabilities: i === 3 ? ["vision"] : ["chat"],
}));

it("matches terms across fields in either order", () => {
  expect(searchModels(models, " VISION  north id/3 ")).toEqual([models[3]]);
  expect(searchModels(models, "vision south")).toEqual([]);
});
it("preserves catalog order and caps both result modes", () => {
  expect(searchModels(models, " ")).toEqual(models.slice(0, 8));
  expect(searchModels(models, "north")).toEqual(models.slice(0, 12));
});
it("deduplicates comparison links before taking three slots", () => {
  expect(comparisonSlugs([" b ", "", "a", "b", "c", "d"])).toEqual(["b", "a", "c"]);
});
