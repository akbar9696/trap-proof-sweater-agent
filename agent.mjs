const money = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;

export function analyzeTrap(input = {}) {
  const upfront = Math.max(0, Number(input.upfront) || 0);
  const monthly = Math.max(0, Number(input.monthly) || 0);
  const months = Math.min(600, Math.max(0, Math.round(Number(input.months) || 0)));
  const fees = Math.max(0, Number(input.fees) || 0);
  const cashPrice = Math.max(0, Number(input.cashPrice) || 0);
  const label = String(input.label || "this deal").trim().slice(0, 80) || "this deal";

  const recurringTotal = money(monthly * months);
  const trueCost = money(upfront + recurringTotal + fees);
  const extraVsCash = cashPrice > 0 ? money(trueCost - cashPrice) : null;
  const extraPercent = cashPrice > 0 ? money((extraVsCash / cashPrice) * 100) : null;

  let score = 0;
  const flags = [];

  if (upfront === 0 && monthly > 0) {
    score += 25;
    flags.push("“$0 down” hides the real bill in the monthly payments.");
  }
  if (months >= 60) {
    score += 25;
    flags.push(`${months} months is a long time to keep paying for one decision.`);
  } else if (months >= 36) {
    score += 15;
    flags.push(`${months} months turns a small payment into a serious commitment.`);
  }
  if (fees > 0) {
    score += Math.min(20, 8 + (fees / Math.max(trueCost, 1)) * 100);
    flags.push(`Fees add ${formatMoney(fees)} before the deal even starts working for you.`);
  }
  if (extraVsCash !== null && extraVsCash > 0) {
    score += Math.min(35, 10 + Math.max(0, extraPercent));
    flags.push(`You pay ${formatMoney(extraVsCash)} more than the cash price (${extraPercent}% extra).`);
  }
  if (monthly > 0 && cashPrice > 0 && monthly * 12 > cashPrice) {
    score += 10;
    flags.push("One year of payments already costs more than buying it in cash.");
  }
  if (flags.length === 0) {
    flags.push("No obvious trap from these numbers — still read the cancellation and late-fee rules.");
  }

  score = Math.min(100, Math.round(score));
  const verdict = score >= 70
    ? "TRAP ALERT"
    : score >= 40
      ? "HANDLE WITH GLOVES"
      : score >= 15
        ? "SMELLS FESTIVE, CHECK TWICE"
        : "PROBABLY FINE";

  const hook = extraVsCash !== null && extraVsCash > 0
    ? `${label}: ${formatMoney(monthly)}/month sounds cute. The real bill is ${formatMoney(trueCost)} — ${formatMoney(extraVsCash)} more than cash.`
    : `${label}: the sticker says ${formatMoney(upfront)} today, but the full bill is ${formatMoney(trueCost)}.`;

  return {
    label,
    upfront,
    monthly,
    months,
    fees,
    cashPrice,
    recurringTotal,
    trueCost,
    extraVsCash,
    extraPercent,
    score,
    verdict,
    flags,
    hook,
    debate: "Smart convenience, or an expensive trap wearing a Santa hat?",
    disclaimer: "Educational estimate only — not financial advice. Verify the contract, APR, taxes, insurance, and cancellation terms."
  };
}

export function formatMoney(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: Number.isInteger(value) ? 0 : 2
  }).format(value);
}

export function reportMarkdown(result) {
  const lines = [
    `# Trap Proof report: ${result.label}`,
    "",
    `**Verdict:** ${result.verdict} (${result.score}/100)`,
    `**True cost:** ${formatMoney(result.trueCost)}`,
    `**Upfront:** ${formatMoney(result.upfront)}`,
    `**Monthly:** ${formatMoney(result.monthly)} × ${result.months} months = ${formatMoney(result.recurringTotal)}`,
    `**Fees:** ${formatMoney(result.fees)}`
  ];
  if (result.cashPrice > 0) {
    lines.push(`**Cash price:** ${formatMoney(result.cashPrice)}`);
    lines.push(`**Extra vs cash:** ${formatMoney(result.extraVsCash)} (${result.extraPercent}%)`);
  }
  lines.push("", "## Why", ...result.flags.map((flag) => `- ${flag}`), "", result.hook, "", `_${result.disclaimer}_`);
  return lines.join("\n");
}
