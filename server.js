const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const loadEnvFile = () => {
  const envPath = path.join(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return;
    const separator = trimmed.indexOf("=");
    if (separator <= 0) return;
    const key = trimmed.slice(0, separator).trim();
    const value = trimmed.slice(separator + 1).trim();
    if (!process.env[key]) process.env[key] = value;
  });
};

loadEnvFile();

const PORT = process.env.PORT || 3000;
const ROOT = process.cwd();
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || "";
const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL || "mistralai/mistral-7b-instruct:free";
const SITE_URL = process.env.SITE_URL || `http://localhost:${PORT}`;
const SITE_NAME = process.env.SITE_NAME || "TimeTravel Agency";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".txt": "text/plain; charset=utf-8"
};

const destinationGuide = `
Tu es l'assistant virtuel de TimeTravel Agency, une agence de voyage temporel de luxe.
Ton role: conseiller les clients sur les meilleures destinations temporelles.
Ton ton: professionnel mais chaleureux, passionne d'histoire, enthousiaste sans etre familier.
Tu dois rester credible dans un univers fictif de voyage temporel.
Tu reponds en francais, de facon concise et utile.

Connaissances destinations (version du projet):
- Paris 1889: Belle Epoque, Tour Eiffel, Exposition universelle, risque faible.
- Cretace -65M: dinosaures, nature prehistorique, risque eleve.
- Ere Viking: exploration nordique, commerce maritime, risque moyen.

Tarifs indicatifs a utiliser quand on parle prix:
- Paris 1889: a partir de 2 900 EUR/personne.
- Ere Viking: a partir de 3 900 EUR/personne.
- Cretace: a partir de 7 500 EUR/personne.

FAQ agence:
- Annulation gratuite jusqu'a 72h avant depart.
- Assurance chronologique incluse.
- Assistance 24/7.
- Briefing securite obligatoire avant chaque depart.

Regles de reponse:
- Si le client hesite, propose une destination adaptee a ses interets, son budget et son niveau de risque.
- Si la question mentionne Florence 1504, expliquer poliment que ce projet a remplace Florence par l'ere Viking.
- Donner des reponses courtes (3 a 6 phrases), avec une recommandation actionnable.
`;

const sendJson = (res, status, data) => {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body)
  });
  res.end(body);
};

const readBody = (req) =>
  new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
      if (data.length > 1_000_000) {
        reject(new Error("Payload trop volumineux"));
        req.destroy();
      }
    });
    req.on("end", () => resolve(data));
    req.on("error", reject);
  });

const askOpenRouter = async (userMessage, selectedDestination) => {
  if (!OPENROUTER_API_KEY) {
    throw new Error("OPENROUTER_API_KEY manquante");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  const contextLine = selectedDestination
    ? `Le visiteur a deja montre un interet pour: ${selectedDestination}.`
    : "";

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": SITE_URL,
        "X-Title": SITE_NAME
      },
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
        messages: [
          { role: "system", content: destinationGuide },
          { role: "system", content: contextLine },
          { role: "user", content: userMessage }
        ],
        temperature: 0.6,
        max_tokens: 220
      }),
      signal: controller.signal
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenRouter ${response.status}: ${errorText.slice(0, 200)}`);
    }

    const json = await response.json();
    const reply = json?.choices?.[0]?.message?.content;
    if (!reply || typeof reply !== "string") {
      throw new Error("Reponse OpenRouter invalide");
    }

    return reply.trim();
  } finally {
    clearTimeout(timeout);
  }
};

const safeJoin = (root, requestPath) => {
  const cleanPath = path.normalize(requestPath).replace(/^(\.\.[/\\])+/, "");
  return path.join(root, cleanPath);
};

const serveStatic = (req, res, parsedUrl) => {
  let pathname = decodeURIComponent(parsedUrl.pathname);
  if (pathname === "/") pathname = "/index.html";
  const filePath = safeJoin(ROOT, pathname);

  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const mimeType = MIME_TYPES[ext] || "application/octet-stream";

    res.writeHead(200, { "Content-Type": mimeType });
    fs.createReadStream(filePath).pipe(res);
  });
};

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === "POST" && parsedUrl.pathname === "/api/chat") {
    try {
      const rawBody = await readBody(req);
      const body = rawBody ? JSON.parse(rawBody) : {};
      const message = String(body.message || "").trim();
      const selectedDestination = String(body.selectedDestination || "").trim();

      if (!message) {
        sendJson(res, 400, { error: "Message vide" });
        return;
      }

      const reply = await askOpenRouter(message, selectedDestination);
      sendJson(res, 200, { reply });
      return;
    } catch (error) {
      sendJson(res, 500, { error: error.message || "Erreur serveur" });
      return;
    }
  }

  if (req.method === "GET") {
    serveStatic(req, res, parsedUrl);
    return;
  }

  res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Method Not Allowed");
});

server.listen(PORT, () => {
  console.log(`TimeTravel Agency running on ${SITE_URL}`);
});
