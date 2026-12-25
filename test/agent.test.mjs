import test from "node:test";
import assert from "node:assert/strict";
import { analyzeTrap, reportMarkdown } from "../agent.mjs";

test("exposes the true cost of a $0-down car", () => {
  const result = analyzeTrap({
    label: "$0 down car",
    upfront: 0,
    monthly: 399,
    months: 72,
    fees: 895,
    cashPrice: 22000
  });
  assert.equal(result.recurringTotal, 28728);
  assert.equal(result.trueCost, 29623);
  assert.equal(result.extraVsCash, 7623);
  assert.equal(result.verdict, "TRAP ALERT");
  assert.ok(result.score >= 70);
});

test("does not invent a trap for a simple cash purchase", () => {
  const result = analyzeTrap({ label: "Cash bike", upfront: 500, monthly: 0, months: 0, fees: 0, cashPrice: 500 });
  assert.equal(result.trueCost, 500);
  assert.equal(result.extraVsCash, 0);
  assert.equal(result.verdict, "PROBABLY FINE");
});

test("markdown report carries the verdict and disclaimer", () => {
  const markdown = reportMarkdown(analyzeTrap({ label: "Sofa", upfront: 49, monthly: 89, months: 24, fees: 199, cashPrice: 899 }));
  assert.match(markdown, /Trap Proof report: Sofa/);
  assert.match(markdown, /not financial advice/);
});
