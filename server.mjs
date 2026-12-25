import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { analyzeTrap, reportMarkdown } from "./agent.mjs";

const root = fileURLToPath(new URL("./public/", import.meta.url));
const port = Number(process.env.PORT || 8080);
const connectorBase = (process.env.GITHUB_CONNECTOR_GATEWAY_URL || "").replace(/\/$/, "");
const githubRepo = process.env.GITHUB_REPO || "";

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml"
};

function sendJson(res, status, body) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 32_768) throw new Error("Request too large");
  }
  return raw ? JSON.parse(raw) : {};
}

async function githubConnector(path, options = {}) {
  if (!connectorBase) {
    return { configured: false, status: 0, body: null };
  }
  const response = await fetch(`${connectorBase}${path}`, {
    ...options,
    headers: {
      accept: "application/vnd.github+json",
      "content-type": "application/json",
      "x-github-api-version": "2022-11-28",
      ...(options.headers || {})
    },
    signal: AbortSignal.timeout(10_000)
  });
  const text = await response.text();
  let body = null;
  try { body = text ? JSON.parse(text) : null; } catch { body = { message: text.slice(0, 300) }; }
  return { configured: true, status: response.status, body };
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

    if (url.pathname === "/health") {
      return sendJson(res, 200, {
        ok: true,
        agent: "Trap Proof Sweater Agent",
        connectorConfigured: Boolean(connectorBase),
        repoConfigured: Boolean(githubRepo)
      });
    }

    if (url.pathname === "/api/analyze" && req.method === "POST") {
      const result = analyzeTrap(await readJson(req));
      return sendJson(res, 200, { result, markdown: reportMarkdown(result) });
    }

    if (url.pathname === "/api/connector/status" && req.method === "GET") {
      if (!connectorBase || !githubRepo) {
        return sendJson(res, 200, {
          configured: false,
          message: "Demo mode: set GITHUB_CONNECTOR_GATEWAY_URL and GITHUB_REPO inside the Sprite. No GitHub token belongs in this app."
        });
      }
      const result = await githubConnector(`/repos/${githubRepo}`);
      return sendJson(res, result.status >= 200 && result.status < 300 ? 200 : 502, {
        configured: true,
        ok: result.status >= 200 && result.status < 300,
        repo: result.body?.full_name || githubRepo,
        private: result.body?.private ?? null,
        message: result.body?.message || "GitHub connector reached through the Sprites gateway."
      });
    }

    if (url.pathname === "/api/connector/save-report" && req.method === "POST") {
      if (!connectorBase || !githubRepo) {
        return sendJson(res, 409, {
          configured: false,
          message: "GitHub connector is not configured yet. The analysis still works in demo mode."
        });
      }
      const result = analyzeTrap(await readJson(req));
      const created = await githubConnector(`/repos/${githubRepo}/issues`, {
        method: "POST",
        body: JSON.stringify({
          title: `Trap Proof: ${result.label} — ${result.verdict} (${result.score}/100)`,
          body: reportMarkdown(result),
          labels: ["trap-proof"]
        })
      });
      const ok = created.status >= 200 && created.status < 300;
      return sendJson(res, ok ? 201 : 502, {
        configured: true,
        ok,
        issueUrl: created.body?.html_url || null,
        message: ok ? "Report saved as a GitHub issue through the Sprites connector." : (created.body?.message || "GitHub connector request failed.")
      });
    }

    if (req.method !== "GET") return sendJson(res, 405, { error: "Method not allowed" });

    const requested = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
    const safePath = normalize(requested).replace(/^(\.\.(\/|\\|$))+/, "");
    const filePath = join(root, safePath);
    const content = await readFile(filePath);
    res.writeHead(200, { "content-type": types[extname(filePath)] || "application/octet-stream" });
    res.end(content);
  } catch (error) {
    if (error?.code === "ENOENT") return sendJson(res, 404, { error: "Not found" });
    return sendJson(res, 500, { error: error instanceof Error ? error.message : "Unknown error" });
  }
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Trap Proof Sweater Agent listening on http://0.0.0.0:${port}`);
  console.log(`GitHub Sprites connector: ${connectorBase ? "configured" : "demo mode"}`);
});
