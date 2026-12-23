"use strict";

/**
 * Canada Points Calculator — pure calculation helpers.
 *
 * No dependencies. Works in the browser (window.PointsCalc) and in
 * Node.js (module.exports) so the same code is covered by the tests.
 *
 * All money values are Canadian dollars unless stated otherwise.
 * Transfer-ratio presets are examples only: ratios change, and some
 * issuer pages lag behind program changes. Always confirm the live
 * ratio in your own account before transferring — transfers are
 * normally final and cannot be reversed.
 */

const TRANSFER_PRESETS = [
  { id: "aeroplan", label: "Air Canada Aeroplan", ratio: 1 },
  { id: "avios", label: "British Airways Club (Avios)", ratio: 1 },
  { id: "flying-blue", label: "Air France–KLM Flying Blue", ratio: 1 },
  { id: "delta", label: "Delta SkyMiles", ratio: 0.75 },
  { id: "cathay", label: "Cathay Pacific Asia Miles", ratio: 0.75 },
  { id: "marriott", label: "Marriott Bonvoy", ratio: 1.2 },
  { id: "hilton", label: "Hilton Honors", ratio: 1 },
  { id: "custom", label: "Custom ratio…", ratio: null },
];

function assertFiniteNonNegative(name, value) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a finite number >= 0`);
  }
}

function assertFinitePositive(name, value) {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a finite number > 0`);
  }
}

/**
 * Value you get per point, in cents, for a redemption.
 * Example: a $500 ticket for 25,000 points + $50 taxes/fees gives
 * (500 - 50) / 25,000 = 1.8 cents per point.
 */
function centsPerPoint({ cashPrice, taxesAndFees = 0, pointsNeeded }) {
  assertFiniteNonNegative("cashPrice", cashPrice);
  assertFiniteNonNegative("taxesAndFees", taxesAndFees);
  assertFinitePositive("pointsNeeded", pointsNeeded);
  const netCashSaved = cashPrice - taxesAndFees;
  return (netCashSaved / pointsNeeded) * 100;
}

/** Plain-language verdict for a cents-per-point result. */
function verdictFor(cpp) {
  if (typeof cpp !== "number" || !Number.isFinite(cpp)) {
    throw new RangeError("cpp must be a finite number");
  }
  if (cpp < 0) return "You would pay more in fees than the cash price. Skip it.";
  if (cpp < 1) return "Below 1¢ per point — usually worse than a simple statement credit.";
  if (cpp < 1.5) return "Fair. Around typical cash-back value.";
  if (cpp < 2.5) return "Good value for most Canadian points programs.";
  return "Excellent value — the kind of redemption points are saved for.";
}

/**
 * Points earned in a month with a capped bonus category.
 * Models, for example, a card earning 5 points per $1 on eats &
 * drinks in Canada on the first $2,500 per month, then 1 per $1.
 * The numbers are inputs, not hard-coded card terms.
 */
function monthlyEarn({
  bonusSpend = 0,
  bonusRate = 5,
  bonusCap = 2500,
  baseRateAfterCap = 1,
  otherSpend = 0,
  otherRate = 1,
} = {}) {
  assertFiniteNonNegative("bonusSpend", bonusSpend);
  assertFiniteNonNegative("bonusRate", bonusRate);
  assertFiniteNonNegative("bonusCap", bonusCap);
  assertFiniteNonNegative("baseRateAfterCap", baseRateAfterCap);
  assertFiniteNonNegative("otherSpend", otherSpend);
  assertFiniteNonNegative("otherRate", otherRate);

  const spendAtBonusRate = Math.min(bonusSpend, bonusCap);
  const spendAfterCap = Math.max(0, bonusSpend - bonusCap);
  const bonusPoints = spendAtBonusRate * bonusRate;
  const afterCapPoints = spendAfterCap * baseRateAfterCap;
  const otherPoints = otherSpend * otherRate;

  return {
    spendAtBonusRate,
    spendAfterCap,
    bonusPoints,
    afterCapPoints,
    otherPoints,
    totalPoints: bonusPoints + afterCapPoints + otherPoints,
    // Extra points versus earning the base rate on the bonus spend.
    extraVsBaseRate: spendAtBonusRate * (bonusRate - baseRateAfterCap),
  };
}

/**
 * Convert points at a transfer ratio (partner points per 1 source point).
 * Optionally rounds the source amount up to a transfer increment,
 * e.g. minimum 1,000 points in steps of 100.
 */
function transferPoints({ points, ratio, increment = 0, minimum = 0 }) {
  assertFiniteNonNegative("points", points);
  assertFinitePositive("ratio", ratio);
  assertFiniteNonNegative("increment", increment);
  assertFiniteNonNegative("minimum", minimum);

  let sourcePoints = points;
  if (increment > 0 && sourcePoints > 0) {
    sourcePoints = Math.ceil(sourcePoints / increment) * increment;
  }
  if (minimum > 0 && sourcePoints > 0 && sourcePoints < minimum) {
    sourcePoints = minimum;
  }
  return {
    sourcePoints,
    partnerPoints: sourcePoints * ratio,
    ratio,
  };
}

/** How many source points you need to reach a partner-points target. */
function sourcePointsNeeded({ partnerPointsNeeded, ratio, increment = 0, minimum = 0 }) {
  assertFiniteNonNegative("partnerPointsNeeded", partnerPointsNeeded);
  assertFinitePositive("ratio", ratio);
  const raw = partnerPointsNeeded / ratio;
  const { sourcePoints, partnerPoints } = transferPoints({
    points: raw,
    ratio,
    increment,
    minimum,
  });
  return { sourcePoints, partnerPoints, ratio };
}

/** Months to reach a points goal at a steady monthly earn rate. */
function monthsToGoal({ goalPoints, currentPoints = 0, pointsPerMonth }) {
  assertFiniteNonNegative("goalPoints", goalPoints);
  assertFiniteNonNegative("currentPoints", currentPoints);
  assertFinitePositive("pointsPerMonth", pointsPerMonth);
  const remaining = Math.max(0, goalPoints - currentPoints);
  return {
    remainingPoints: remaining,
    months: remaining / pointsPerMonth,
    wholeMonths: Math.ceil(remaining / pointsPerMonth),
  };
}

const api = {
  TRANSFER_PRESETS,
  centsPerPoint,
  verdictFor,
  monthlyEarn,
  transferPoints,
  sourcePointsNeeded,
  monthsToGoal,
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = api;
}
if (typeof window !== "undefined") {
  window.PointsCalc = api;
}
