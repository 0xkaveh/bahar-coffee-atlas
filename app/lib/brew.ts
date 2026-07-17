/**
 * Pure brewing calculations shared by UI and server code.
 *
 * Recipes store water distribution as percentages so a single recipe can be
 * converted for different doses and ratios without coupling this module to UI.
 */

export const BREW_LIMITS = Object.freeze({
  doseGrams: { min: 1, max: 1_000 },
  ratio: { min: 1, max: 30 },
  durationSeconds: { min: 1, max: 7_200 },
});

export type BrewInput = {
  doseGrams: number;
  ratio: number;
  durationSeconds?: number;
};

export type BrewValidationField = "doseGrams" | "ratio" | "durationSeconds";

export type BrewValidationError = {
  field: BrewValidationField;
  code: "not_finite" | "not_integer" | "below_minimum" | "above_maximum";
  message: string;
};

export type BrewValidationResult =
  | { valid: true; errors: [] }
  | { valid: false; errors: BrewValidationError[] };

export type RecipeStep = {
  id: string;
  waterPercent: number;
  durationSeconds: number;
};

export type ScaledRecipeStep = RecipeStep & {
  waterGrams: number;
  cumulativeWaterGrams: number;
  startsAtSeconds: number;
  endsAtSeconds: number;
};

const WATER_PRECISION = 10;
const PERCENT_TOTAL = 100;
const PERCENT_EPSILON = 0.001;

function roundWater(value: number): number {
  return Math.round((value + Number.EPSILON) * WATER_PRECISION) / WATER_PRECISION;
}

function validateNumber(
  field: BrewValidationField,
  value: number,
  limits: { min: number; max: number },
  integerOnly = false,
): BrewValidationError[] {
  if (!Number.isFinite(value)) {
    return [{ field, code: "not_finite", message: `${field} باید یک عدد محدود باشد.` }];
  }

  if (integerOnly && !Number.isInteger(value)) {
    return [{ field, code: "not_integer", message: `${field} باید عدد صحیح باشد.` }];
  }

  if (value < limits.min) {
    return [
      {
        field,
        code: "below_minimum",
        message: `${field} باید حداقل ${limits.min} باشد.`,
      },
    ];
  }

  if (value > limits.max) {
    return [
      {
        field,
        code: "above_maximum",
        message: `${field} باید حداکثر ${limits.max} باشد.`,
      },
    ];
  }

  return [];
}

/** Returns all validation errors so a form can render fields in one pass. */
export function validateBrewInput(input: BrewInput): BrewValidationResult {
  const errors = [
    ...validateNumber("doseGrams", input.doseGrams, BREW_LIMITS.doseGrams),
    ...validateNumber("ratio", input.ratio, BREW_LIMITS.ratio),
  ];

  if (input.durationSeconds !== undefined) {
    errors.push(
      ...validateNumber(
        "durationSeconds",
        input.durationSeconds,
        BREW_LIMITS.durationSeconds,
        true,
      ),
    );
  }

  return errors.length === 0 ? { valid: true, errors: [] } : { valid: false, errors };
}

function assertValidBrewInput(input: BrewInput): void {
  const result = validateBrewInput(input);

  if (!result.valid) {
    const detail = result.errors.map((error) => `${error.field}:${error.code}`).join(", ");
    throw new RangeError(`ورودی نامعتبر دم‌آوری (${detail})`);
  }
}

/** Calculates total water and rounds to the nearest 0.1 gram. */
export function calculateWaterGrams(doseGrams: number, ratio: number): number {
  assertValidBrewInput({ doseGrams, ratio });
  return roundWater(doseGrams * ratio);
}

function assertValidRecipeSteps(steps: readonly RecipeStep[]): void {
  if (steps.length === 0) {
    throw new RangeError("دستور دم‌آوری باید حداقل یک مرحله داشته باشد.");
  }

  let totalPercent = 0;
  let totalDuration = 0;
  const ids = new Set<string>();

  for (const step of steps) {
    if (step.id.trim().length === 0 || ids.has(step.id)) {
      throw new RangeError("شناسه هر مرحله باید غیرخالی و یکتا باشد.");
    }

    ids.add(step.id);

    if (!Number.isFinite(step.waterPercent) || step.waterPercent <= 0) {
      throw new RangeError("درصد آب هر مرحله باید عددی محدود و بزرگ‌تر از صفر باشد.");
    }

    if (!Number.isInteger(step.durationSeconds) || step.durationSeconds <= 0) {
      throw new RangeError("مدت هر مرحله باید عدد صحیح و بزرگ‌تر از صفر باشد.");
    }

    totalPercent += step.waterPercent;
    totalDuration += step.durationSeconds;
  }

  if (Math.abs(totalPercent - PERCENT_TOTAL) > PERCENT_EPSILON) {
    throw new RangeError("مجموع درصد آب مرحله‌ها باید دقیقاً ۱۰۰ باشد.");
  }

  if (totalDuration > BREW_LIMITS.durationSeconds.max) {
    throw new RangeError(`مدت کل دستور نباید بیشتر از ${BREW_LIMITS.durationSeconds.max} ثانیه باشد.`);
  }
}

/** Calculates recipe duration from consecutive step durations. */
export function calculateRecipeDuration(steps: readonly RecipeStep[]): number {
  assertValidRecipeSteps(steps);
  return steps.reduce((total, step) => total + step.durationSeconds, 0);
}

/** Derives timer progress from wall-clock time so background throttling cannot lose seconds. */
export function calculateElapsedSeconds(
  startedAtMs: number,
  elapsedAtStart: number,
  nowMs: number,
  maximumSeconds: number,
): number {
  if (![startedAtMs, elapsedAtStart, nowMs, maximumSeconds].every(Number.isFinite)) {
    throw new TypeError("مقادیر زمان‌سنج باید عدد محدود باشند.");
  }
  if (startedAtMs < 0 || elapsedAtStart < 0 || nowMs < startedAtMs || maximumSeconds < 0) {
    throw new RangeError("مقادیر زمان‌سنج خارج از محدوده هستند.");
  }

  return Math.min(maximumSeconds, elapsedAtStart + Math.floor((nowMs - startedAtMs) / 1000));
}

/**
 * Converts percentage-based steps to gram values for a target dose and ratio.
 * The final step absorbs decimal rounding so the sum always equals total water.
 */
export function scaleRecipeSteps(
  steps: readonly RecipeStep[],
  doseGrams: number,
  ratio: number,
): ScaledRecipeStep[] {
  assertValidRecipeSteps(steps);
  const totalWaterGrams = calculateWaterGrams(doseGrams, ratio);
  let allocatedWaterGrams = 0;
  let elapsedSeconds = 0;

  return steps.map((step, index) => {
    const isLastStep = index === steps.length - 1;
    const waterGrams = isLastStep
      ? roundWater(totalWaterGrams - allocatedWaterGrams)
      : roundWater((totalWaterGrams * step.waterPercent) / PERCENT_TOTAL);
    const startsAtSeconds = elapsedSeconds;

    allocatedWaterGrams = roundWater(allocatedWaterGrams + waterGrams);
    elapsedSeconds += step.durationSeconds;

    return {
      ...step,
      waterGrams,
      cumulativeWaterGrams: allocatedWaterGrams,
      startsAtSeconds,
      endsAtSeconds: elapsedSeconds,
    };
  });
}
