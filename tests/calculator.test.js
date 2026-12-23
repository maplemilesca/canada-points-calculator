"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {
  TRANSFER_PRESETS,
  centsPerPoint,
  verdictFor,
  monthlyEarn,
  transferPoints,
  sourcePointsNeeded,
  monthsToGoal,
} = require("../calculator.js");

test("centsPerPoint: $500 ticket, $50 fees, 25,000 points = 1.8¢", () => {
  const cpp = centsPerPoint({ cashPrice: 500, taxesAndFees: 50, pointsNeeded: 25000 });
  assert.ok(Math.abs(cpp - 1.8) < 1e-9, `expected ~1.8, got ${cpp}`);
});

test("centsPerPoint: fees above cash price gives a negative value", () => {
  assert.ok(centsPerPoint({ cashPrice: 100, taxesAndFees: 150, pointsNeeded: 10000 }) < 0);
});

test("centsPerPoint: rejects zero points and negative inputs", () => {
  assert.throws(() => centsPerPoint({ cashPrice: 500, pointsNeeded: 0 }), RangeError);
  assert.throws(() => centsPerPoint({ cashPrice: -1, pointsNeeded: 100 }), RangeError);
  assert.throws(() => centsPerPoint({ cashPrice: NaN, pointsNeeded: 100 }), RangeError);
});

test("verdictFor: bands", () => {
  assert.match(verdictFor(-0.5), /Skip/);
  assert.match(verdictFor(0.8), /Below 1¢/);
  assert.match(verdictFor(1.2), /Fair/);
  assert.match(verdictFor(2), /Good/);
  assert.match(verdictFor(4), /Excellent/);
});

test("monthlyEarn: under the cap, 5x on $800 food + 1x on $1,200 other", () => {
  const r = monthlyEarn({ bonusSpend: 800, otherSpend: 1200 });
  assert.equal(r.bonusPoints, 4000);
  assert.equal(r.afterCapPoints, 0);
  assert.equal(r.otherPoints, 1200);
  assert.equal(r.totalPoints, 5200);
});

test("monthlyEarn: over the cap, excess bonus spend drops to base rate", () => {
  // $2,900 bonus spend: first $2,500 at 5x, remaining $400 at 1x.
  const r = monthlyEarn({ bonusSpend: 2900, otherSpend: 0 });
  assert.equal(r.spendAtBonusRate, 2500);
  assert.equal(r.spendAfterCap, 400);
  assert.equal(r.bonusPoints, 12500);
  assert.equal(r.afterCapPoints, 400);
  assert.equal(r.totalPoints, 12900);
  // Waiting for the cap to reset would earn 400 x 5 = 2,000 instead of 400.
  assert.equal(400 * 5 - r.afterCapPoints, 1600);
});

test("monthlyEarn: exactly at the cap earns full bonus, nothing after", () => {
  const r = monthlyEarn({ bonusSpend: 2500 });
  assert.equal(r.bonusPoints, 12500);
  assert.equal(r.spendAfterCap, 0);
});

test("transferPoints: 1:1 keeps the balance", () => {
  assert.deepEqual(transferPoints({ points: 60000, ratio: 1 }), {
    sourcePoints: 60000,
    partnerPoints: 60000,
    ratio: 1,
  });
});

test("transferPoints: 0.75 ratio shrinks the balance", () => {
  assert.equal(transferPoints({ points: 60000, ratio: 0.75 }).partnerPoints, 45000);
});

test("transferPoints: rounds up to increment and applies minimum", () => {
  const r = transferPoints({ points: 1050, ratio: 1, increment: 100, minimum: 1000 });
  assert.equal(r.sourcePoints, 1100);
  const small = transferPoints({ points: 200, ratio: 1, increment: 100, minimum: 1000 });
  assert.equal(small.sourcePoints, 1000);
});

test("sourcePointsNeeded: target at 0.75 needs more source points", () => {
  const r = sourcePointsNeeded({ partnerPointsNeeded: 45000, ratio: 0.75, increment: 100 });
  assert.equal(r.sourcePoints, 60000);
  assert.equal(r.partnerPoints, 45000);
});

test("monthsToGoal: 50,000 to go at 5,200/month is 10 whole months", () => {
  const r = monthsToGoal({ goalPoints: 60000, currentPoints: 10000, pointsPerMonth: 5200 });
  assert.equal(r.remainingPoints, 50000);
  assert.equal(r.wholeMonths, 10);
});

test("monthsToGoal: goal already reached", () => {
  const r = monthsToGoal({ goalPoints: 10000, currentPoints: 12000, pointsPerMonth: 1000 });
  assert.equal(r.remainingPoints, 0);
  assert.equal(r.wholeMonths, 0);
});

test("presets include the three 1:1 airline partners", () => {
  const byId = Object.fromEntries(TRANSFER_PRESETS.map((p) => [p.id, p.ratio]));
  assert.equal(byId["aeroplan"], 1);
  assert.equal(byId["avios"], 1);
  assert.equal(byId["flying-blue"], 1);
});
