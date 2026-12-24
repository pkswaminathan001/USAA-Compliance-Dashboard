// server.mjs — single-server launcher for cloud deployment (Render/Railway/Fly.io)
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import http from "node:http";
import { readFileSync } from "node:fs";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;

const BASIC_USER = process.env.BASIC_AUTH_USER || "swaminathan";
const BASIC_PASS = process.env.BASIC_AUTH_PASS || "Swaminathan@123";
const LLM_BASE_URL = process.env.LLM_BASE_URL || "http://127.0.0.1:8091";
const LLM_API_KEY  = process.env.LLM_API_KEY  || (() => {
  try { return readFileSync("/home/swaminathan/.config/saig/llama-api-key", "utf8").trim(); }
  catch { return ""; }
})();
const LLM_MODEL = process.env.LLM_MODEL || "saig-qwen-local";

const expected = "Basic " + Buffer.from(`${BASIC_USER}:${BASIC_PASS}`).toString("base64");

// Basic Auth middleware
app.use((req, res, next) => {
  if (req.headers.authorization !== expected) {
    res.writeHead(401, { "WWW-Authenticate": 'Basic realm="Compliance Dashboard"' });
    return res.end("Authentication required");
  }
  next();
});

app.use(express.json({ limit: "2mb" }));

// /api/ai → forwards to local llama-server OR an OpenAI-compatible cloud endpoint
app.post("/api/ai", async (req, res) => {
  try {
    const { question, aligned = [] } = req.body;
    const context = aligned.slice(0, 30).map(r =>
      `${r.control} | Y1=₹${r.amountY1} Y2=₹${r.amountY2} Y3=₹${r.amountY3} | trend=${r.trend} | sevY3=${r.severityY3 || ""} | pageY1=${r.pageY1 || "—"} pageY2=${r.pageY2 || "—"} pageY3=${r.pageY3 || "—"}`
    ).join("\n");

    const payload = JSON.stringify({
      model: LLM_MODEL,
      messages: [
        { role: "system", content: "You are an audit compliance assistant. Answer strictly using the DATA provided. Cite year and page. Be concise, bullet points." },
        { role: "user", content: `DATA:\n${context}\n\nQUESTION: ${question}\nANSWER:` }
      ],
      temperature: 0.2,
      max_tokens: 400,
      stream: false
    });

    const u = new URL(LLM_BASE_URL + "/v1/chat/completions");
    const llmReq = http.request({
      host: u.hostname, port: u.port || 80, path: u.pathname, method: "POST",
      headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload),
                 ...(LLM_API_KEY ? { "Authorization": `Bearer ${LLM_API_KEY}` } : {}) }
    }, (llmRes) => {
      let out = ""; llmRes.on("data", c => out += c);
      llmRes.on("end", () => {
        try {
          const parsed = JSON.parse(out);
          const answer = parsed?.choices?.[0]?.message?.content || "No answer from model.";
          res.json({ answer });
        } catch { res.status(502).json({ error: "LLM parse error", raw: out.slice(0, 300) }); }
      });
    });
    llmReq.on("error", e => res.status(503).json({ error: "LLM not reachable: " + e.message }));
    llmReq.write(payload); llmReq.end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Serve built frontend from dist/
app.use(express.static(path.join(__dirname, "dist")));
app.get("/{*splat}", (_req, res) => res.sendFile(path.join(__dirname, "dist", "index.html")));

app.listen(PORT, () => console.log(`Compliance Dashboard on http://0.0.0.0:${PORT}`));
