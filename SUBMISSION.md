# Fly.io Hack-mas submission kit

## One-sentence description

Trap Proof Sweater Agent is a gloriously tacky personal agent on a Fly.io Sprite that exposes the true cost of “$0 down” money traps and saves each report to GitHub through a Sprites connector, keeping the GitHub token off the Sprite.

## Demo script (30–45 seconds)

1. Open the public Sprite URL.
2. Show the $0-down car preset: $399/month × 72 months + $895 fees.
3. Reveal the verdict: **TRAP ALERT — real bill $29,623**, which is **$7,623 more** than the $22,000 cash price.
4. Click **Save report via GitHub connector**.
5. Open the created GitHub issue to prove the connector worked without a token inside the Sprite.
6. End with: “Smart convenience, or an expensive trap wearing a Santa hat?”

## Public demo post draft

🎄 I built Trap Proof Sweater Agent for @flydotio Hack-mas: a gloriously tacky personal agent on a Sprite that reveals the real bill behind “$0 down” deals and saves reports to GitHub through a Sprites connector — no GitHub token inside the Sprite.

Demo: https://trap-proof-calbs.sprites.app
Code: https://github.com/akbar9696/trap-proof-sweater-agent

$0 down, $399/month, 72 months = a $29,623 bill. Smart convenience, or a trap wearing a Santa hat? 🧦🚨

## Submission fields

- Code link: https://github.com/akbar9696/trap-proof-sweater-agent
- Demo link: https://trap-proof-calbs.sprites.app (public demo post URL menyusul, tag @flydotio)
- Description: use the one-sentence description above.

## Hard stops before submitting

- [x] Fly.io did not require a payment card.
- [x] Sprite is running on welcome/Free credit only.
- [x] GitHub connector is granted only to this Sprite.
- [x] Connector status endpoint returns `ok: true`.
- [x] Save-report creates a real GitHub issue.
- [ ] Public demo post tags @flydotio.
- [ ] Usage checked; destroy Sprite after demo/submission if there is any paid-plan risk.

## Verified 26 Dec 2026 ~03:40 WIB

- Health: `{"ok":true,"connectorConfigured":true,"repoConfigured":true}`
- Connector status: `ok:true`, repo `akbar9696/trap-proof-sweater-agent` (public)
- Save-report issue: https://github.com/akbar9696/trap-proof-sweater-agent/issues/1
- Analyze preset: TRAP ALERT 96/100, true cost $29,623
- Local tests: 3/3 pass. Usage ~14.8 cpu-s / 0.030 GiB-h, spend limit set $1, no card.
- Remaining before submit: public demo post tagging @flydotio + Hack-mas submission form (target safe 1 Jan 2027 15:00 WIB).
