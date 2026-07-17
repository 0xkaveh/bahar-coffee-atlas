import test from "node:test";
import assert from "node:assert/strict";

import {
  BREW_LIMITS,
  calculateElapsedSeconds,
  calculateRecipeDuration,
  calculateWaterGrams,
  scaleRecipeSteps,
  validateBrewInput,
} from "../app/lib/brew.ts";
import { V60_BASE_DOSE, V60_BASE_RATIO, v60RecipeSteps } from "../app/data/v60.ts";

const v60Steps = [
  { id: "bloom", waterPercent: 20, durationSeconds: 45 },
  { id: "first-pour", waterPercent: 35, durationSeconds: 45 },
  { id: "final-pour", waterPercent: 45, durationSeconds: 90 },
];

test("calculates 15g × 16 as 240g water", () => {
  assert.equal(calculateWaterGrams(15, 16), 240);
});

test("calculates 20g × 15 as 300g water", () => {
  assert.equal(calculateWaterGrams(20, 15), 300);
});

test("accepts exact input and duration boundaries", () => {
  assert.deepEqual(
    validateBrewInput({
      doseGrams: BREW_LIMITS.doseGrams.min,
      ratio: BREW_LIMITS.ratio.min,
      durationSeconds: BREW_LIMITS.durationSeconds.min,
    }),
    { valid: true, errors: [] },
  );

  assert.deepEqual(
    validateBrewInput({
      doseGrams: BREW_LIMITS.doseGrams.max,
      ratio: BREW_LIMITS.ratio.max,
      durationSeconds: BREW_LIMITS.durationSeconds.max,
    }),
    { valid: true, errors: [] },
  );
});

test("reports all out-of-range inputs without throwing", () => {
  const result = validateBrewInput({ doseGrams: 0, ratio: 31, durationSeconds: 0 });

  assert.equal(result.valid, false);
  assert.deepEqual(
    result.errors.map(({ field, code }) => [field, code]),
    [
      ["doseGrams", "below_minimum"],
      ["ratio", "above_maximum"],
      ["durationSeconds", "below_minimum"],
    ],
  );
});

test("rejects non-finite values and fractional duration", () => {
  const nonFinite = validateBrewInput({ doseGrams: Number.NaN, ratio: Infinity });
  const fractionalDuration = validateBrewInput({ doseGrams: 15, ratio: 16, durationSeconds: 2.5 });

  assert.equal(nonFinite.valid, false);
  assert.deepEqual(nonFinite.errors.map(({ code }) => code), ["not_finite", "not_finite"]);
  assert.equal(fractionalDuration.valid, false);
  assert.equal(fractionalDuration.errors[0]?.code, "not_integer");
  assert.throws(() => calculateWaterGrams(-15, 16), RangeError);
});

test("scales percentage steps and preserves exact total water", () => {
  const scaled = scaleRecipeSteps(v60Steps, 15, 16);

  assert.deepEqual(
    scaled.map(({ waterGrams }) => waterGrams),
    [48, 84, 108],
  );
  assert.deepEqual(
    scaled.map(({ cumulativeWaterGrams }) => cumulativeWaterGrams),
    [48, 132, 240],
  );
  assert.deepEqual(
    scaled.map(({ startsAtSeconds, endsAtSeconds }) => [startsAtSeconds, endsAtSeconds]),
    [
      [0, 45],
      [45, 90],
      [90, 180],
    ],
  );
});

test("calculates total recipe duration", () => {
  assert.equal(calculateRecipeDuration(v60Steps), 180);
});

test("rejects invalid recipe steps", () => {
  assert.throws(() => scaleRecipeSteps([], 15, 16), /حداقل یک مرحله/);
  assert.throws(
    () =>
      scaleRecipeSteps(
        [
          { id: "one", waterPercent: 40, durationSeconds: 30 },
          { id: "two", waterPercent: 40, durationSeconds: 30 },
        ],
        15,
        16,
      ),
    /۱۰۰/,
  );
  assert.throws(
    () => scaleRecipeSteps([{ id: "bad", waterPercent: 100, durationSeconds: -1 }], 15, 16),
    /مدت هر مرحله/,
  );
  assert.throws(
    () =>
      scaleRecipeSteps(
        [
          { id: "duplicate", waterPercent: 50, durationSeconds: 30 },
          { id: "duplicate", waterPercent: 50, durationSeconds: 30 },
        ],
        15,
        16,
      ),
    /یکتا/,
  );
});

test("the published V60 recipe preserves its 250g total and exact timeline", () => {
  const scaled = scaleRecipeSteps(v60RecipeSteps, V60_BASE_DOSE, V60_BASE_RATIO);

  assert.deepEqual(scaled.map(({ cumulativeWaterGrams }) => cumulativeWaterGrams), [45, 110, 170, 220, 250]);
  assert.deepEqual(scaled.map(({ endsAtSeconds }) => endsAtSeconds), [40, 60, 80, 100, 195]);
});

test("timer derives progress from wall-clock time and clamps at completion", () => {
  assert.equal(calculateElapsedSeconds(1_000, 12, 4_900, 195), 15);
  assert.equal(calculateElapsedSeconds(1_000, 190, 20_000, 195), 195);
  assert.throws(() => calculateElapsedSeconds(2_000, 0, 1_000, 195), RangeError);
});
