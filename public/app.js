const form = document.querySelector("#trapForm");
const resultBox = document.querySelector("#result");
const connectorStatus = document.querySelector("#connectorStatus");
let lastInput = null;
let lastMarkdown = "";

const presets = {
  car: { label: "$0 down car", upfront: 0, monthly: 399, months: 72, fees: 895, cashPrice: 22000 },
  sofa: { label: "Rent-to-own sofa", upfront: 49, monthly: 89, months: 24, fees: 199, cashPrice: 899 },
  phone: { label: "“Free” phone", upfront: 0, monthly: 45, months: 36, fees: 120, cashPrice: 999 }
};

const money = (value) => new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: Number.isInteger(value) ? 0 : 2
}).format(value);

function formInput() {
  const data = new FormData(form);
  return {
    label: data.get("label"),
    upfront: Number(data.get("upfront")),
    monthly: Number(data.get("monthly")),
    months: Number(data.get("months")),
    fees: Number(data.get("fees")),
    cashPrice: Number(data.get("cashPrice"))
  };
}

async function analyze() {
  lastInput = formInput();
  resultBox.innerHTML = '<p class="placeholder">🎅 Counting every sneaky dollar…</p>';
  const response = await fetch("/api/analyze", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(lastInput)
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || "Analysis failed");
  const r = payload.result;
  lastMarkdown = payload.markdown;
  resultBox.innerHTML = `
    <div class="verdict">
      <div><p class="eyebrow">${escapeHtml(r.label)}</p><h2>${r.verdict}</h2></div>
      <div class="score">${r.score}/100<br>trap</div>
    </div>
    <p class="big">Real bill: ${money(r.trueCost)}</p>
    <p class="hook">${escapeHtml(r.hook)}</p>
    <ul class="flags">${r.flags.map((flag) => `<li>${escapeHtml(flag)}</li>`).join("")}</ul>
    <p class="hook">🗣️ ${escapeHtml(r.debate)}</p>
    <div class="actions">
      <button class="save" id="saveReport" type="button">🐙 Save report via GitHub connector</button>
      <button class="copy" id="copyReport" type="button">📋 Copy report</button>
    </div>
    <p class="status" id="saveStatus"></p>
    <p>${escapeHtml(r.disclaimer)}</p>`;

  document.querySelector("#copyReport").addEventListener("click", async () => {
    await navigator.clipboard.writeText(lastMarkdown);
    document.querySelector("#saveStatus").textContent = "Report copied.";
  });
  document.querySelector("#saveReport").addEventListener("click", saveReport);
}

async function saveReport() {
  const status = document.querySelector("#saveStatus");
  status.textContent = "Sending through the Sprites GitHub connector…";
  const response = await fetch("/api/connector/save-report", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(lastInput)
  });
  const payload = await response.json();
  status.innerHTML = payload.issueUrl
    ? `${escapeHtml(payload.message)} <a href="${payload.issueUrl}" target="_blank" rel="noreferrer">Open GitHub issue</a>`
    : escapeHtml(payload.message || payload.error || "Connector request failed.");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
  }[char]));
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  analyze().catch((error) => { resultBox.innerHTML = `<p class="placeholder">🚨 ${escapeHtml(error.message)}</p>`; });
});

document.querySelectorAll("[data-preset]").forEach((button) => {
  button.addEventListener("click", () => {
    const preset = presets[button.dataset.preset];
    for (const [name, value] of Object.entries(preset)) form.elements[name].value = value;
    analyze().catch(console.error);
  });
});

fetch("/api/connector/status")
  .then((response) => response.json())
  .then((payload) => {
    connectorStatus.textContent = payload.configured
      ? `🐙 GitHub connector: ${payload.ok ? "connected" : "configured, check access"} (${payload.repo})`
      : "🧪 Demo mode — GitHub connector not configured yet";
    connectorStatus.title = payload.message || "";
  })
  .catch(() => { connectorStatus.textContent = "Connector status unavailable"; });

analyze().catch(console.error);
