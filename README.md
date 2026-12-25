# 🎄 Trap Proof Sweater Agent

A gloriously tacky personal agent for **Fly.io Hack-mas 2026**. It wears the ugliest sweater on the internet, sniffs out money traps, reveals the full bill behind “$0 down” and “only $X/month”, then saves the report as a GitHub issue through a **Sprites connector** — so the GitHub token never enters the Sprite.

## What it does

- Calculates the true cost: upfront + monthly × months + fees.
- Compares it with the cash price and shows the extra amount and percentage.
- Scores the trap from 0–100 and explains every red flag in plain English.
- Generates a debate-ready hook: *“Smart convenience, or an expensive trap wearing a Santa hat?”*
- Checks the GitHub connector through the Sprites gateway.
- Saves a Markdown report as a GitHub issue through that connector.
- Works in demo mode without any connector, API key, model subscription, or paid dependency.

Example: a $0-down car at $399/month for 72 months plus $895 in fees is not “free today.” It is a **$29,623** bill — **$7,623 more** than a $22,000 cash price.

## Run locally

Requires Node.js 20+. There are no npm dependencies.

```bash
npm test
npm start
# open http://localhost:8080
```

## Run on a Fly.io Sprite

1. Create or open a Sprite from the Fly.io dashboard / flyctl.
2. Clone or copy this repository into the Sprite.
3. In the Fly.io dashboard, open your organization → **Connectors** → **Add connection** → **GitHub**.
4. Grant that connector access only to this Sprite (name prefix or label). Restrict endpoints to the repository paths you need if your dashboard/API allows it.
5. Copy the connector gateway URL shown on the connector detail page. It looks like one of:
   - Sprites 2: `http://sprite.internal/v1/gateway/github/<connection_id>`
   - Sprites 1: `https://api.sprites.dev/v1/gateway/github/<connection_id>`
6. Register the web service inside the Sprite, replacing the placeholders:

```bash
cd trap-proof-sweater-agent
sprite-env services create trap-proof \
  --cmd node \
  --args server.mjs \
  --http-port 8080 \
  --env PORT=8080,GITHUB_CONNECTOR_GATEWAY_URL=<gateway-url>,GITHUB_REPO=<owner>/<repo>
```

7. Make the Sprite URL public only when you are ready to demo it.
8. Verify:
   - `GET /health`
   - `GET /api/connector/status`
   - Click **Save report via GitHub connector** and confirm the issue appears.

> Security note: never put a GitHub token in `.env`, source code, or the Sprite. This app intentionally has no token setting. The Sprites gateway attaches the credential outside the Sprite.

## $0 guardrails used for this entry

- No paid model or API dependency.
- No npm packages to install.
- Stop immediately if Fly.io requires a payment card before the Sprite can run.
- Use only welcome/Free-plan credit that does not require a card.
- Watch usage during the demo.
- Destroy the Sprite after submission/demo if keeping it could move the account to a paid plan.

## API

### `POST /api/analyze`

```json
{
  "label": "$0 down car",
  "upfront": 0,
  "monthly": 399,
  "months": 72,
  "fees": 895,
  "cashPrice": 22000
}
```

### `GET /api/connector/status`

Checks the configured repository through the GitHub Sprites connector.

### `POST /api/connector/save-report`

Runs the same analysis and creates a GitHub issue through the connector.

## Disclaimer

Educational estimates only — not financial advice. Always verify APR, taxes, insurance, late fees, cancellation terms, and the full contract.

## License

MIT
