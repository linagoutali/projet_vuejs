// ============================================================================
//  KŌRA STUDIO — Serveur local (aucune dépendance, Node 18+)
//  • Sert les fichiers statiques du projet
//  • POST /api/ai  → relaie vers Groq (la clé reste côté serveur, jamais dans le navigateur)
//
//  Lancement :
//    1) copier .env.example en .env et y mettre GROQ_API_KEY
//    2) node server.js   puis ouvrir http://localhost:3000
// ============================================================================
const http = require("http");
const fs = require("fs");
const path = require("path");

// ---- Mini lecteur de .env (évite d'installer dotenv) ----
try {
  const envFile = fs.readFileSync(path.join(__dirname, ".env"), "utf8");
  envFile.split(/\r?\n/).forEach((line) => {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
    if (m && !line.trim().startsWith("#") && !(m[1] in process.env)) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  });
} catch { /* pas de .env : on utilise les variables d'environnement */ }

const PORT = process.env.PORT || 3000;
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
const MAX_BODY = 200 * 1024;          // 200 Ko max par requête
const MAX_MESSAGES = 20;              // historique conservé
const RATE_LIMIT = 20;                // requêtes / minute / IP
const hits = new Map();

const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
  ".webp": "image/webp", ".svg": "image/svg+xml", ".ico": "image/x-icon"
};

function send(res, status, obj) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(obj));
}

function limited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60000);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > RATE_LIMIT;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > MAX_BODY) { reject(new Error("too_large")); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

async function handleAi(req, res) {
  if (!process.env.GROQ_API_KEY) {
    return send(res, 500, { error: "GROQ_API_KEY manquante côté serveur (voir .env.example)." });
  }
  if (limited(req.socket.remoteAddress || "?")) {
    return send(res, 429, { error: "Trop de requêtes, réessayez dans une minute." });
  }
  let payload;
  try { payload = JSON.parse(await readBody(req)); }
  catch (e) { return send(res, e.message === "too_large" ? 413 : 400, { error: "Requête invalide." }); }

  const messages = Array.isArray(payload.messages) ? payload.messages : [];
  const clean = messages
    .filter((m) => m && ["system", "user", "assistant"].includes(m.role) && typeof m.content === "string")
    .slice(-MAX_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 12000) }));
  if (!clean.some((m) => m.role === "user")) return send(res, 400, { error: "Message vide." });

  try {
    const r = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + process.env.GROQ_API_KEY
      },
      body: JSON.stringify({
        model: MODEL,                 // modèle imposé par le serveur
        messages: clean,
        temperature: 0.6,
        max_completion_tokens: 1200,
        reasoning_effort: "low"
      })
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      console.error("Groq error", r.status, JSON.stringify(data).slice(0, 300));
      return send(res, 502, { error: (data.error && data.error.message) || "Erreur du service IA." });
    }
    const reply = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    return send(res, 200, { reply: reply || "" });
  } catch (err) {
    console.error("Proxy error", err);
    return send(res, 502, { error: "Impossible de joindre le service IA." });
  }
}

function serveStatic(req, res) {
  let urlPath = decodeURIComponent(req.url.split("?")[0]);
  if (urlPath === "/") urlPath = "/index.html";
  const file = path.normalize(path.join(__dirname, urlPath));
  const rel = path.relative(__dirname, file);
  // Sécurité : pas de sortie du dossier, pas de fichiers secrets / serveur
  if (rel.startsWith("..") || path.isAbsolute(rel) || /^(\.|server\.js$)/.test(rel) || rel.includes(path.sep + ".")) {
    res.writeHead(403); return res.end("Forbidden");
  }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end("Not found"); }
    res.writeHead(200, { "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream" });
    res.end(buf);
  });
}

http.createServer((req, res) => {
  if (req.url.split("?")[0] === "/api/ai") {
    if (req.method !== "POST") return send(res, 405, { error: "POST uniquement." });
    return handleAi(req, res);
  }
  if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405); return res.end(); }
  serveStatic(req, res);
}).listen(PORT, () => {
  console.log(`KŌRA STUDIO → http://localhost:${PORT}`);
  if (!process.env.GROQ_API_KEY) console.warn("⚠ GROQ_API_KEY absente : l'assistant IA ne répondra pas.");
});
