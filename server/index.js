import express from "express";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MongoClient } from "mongodb";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const APP_PASSWORD = process.env.APP_PASSWORD || "";
const SECRET = process.env.SESSION_SECRET || APP_PASSWORD || "dev-secret";
const TOKEN_DAYS = 90;

// ---------- storage (MongoDB, or memory when MONGODB_URI is missing) ----------
let col = null;
const mem = new Map();
async function connect() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn("MONGODB_URI não definido: usando memória (os dados somem ao reiniciar).");
    return;
  }
  const client = new MongoClient(uri);
  await client.connect();
  col = client.db(process.env.MONGODB_DB || "inglesapp").collection("progress");
  console.log("MongoDB conectado.");
}
async function load(id) {
  if (!col) return mem.get(id) || null;
  const doc = await col.findOne({ _id: id });
  return doc ? doc.data : null;
}
async function save(id, data) {
  if (!col) return void mem.set(id, data);
  await col.updateOne({ _id: id }, { $set: { data, updatedAt: new Date() } }, { upsert: true });
}

// ---------- auth ----------
const b64 = (s) => Buffer.from(s).toString("base64url");
const sign = (p) => crypto.createHmac("sha256", SECRET).update(p).digest("base64url");
function makeToken() {
  const payload = b64(JSON.stringify({ u: "me", exp: Date.now() + TOKEN_DAYS * 864e5 }));
  return `${payload}.${sign(payload)}`;
}
function verify(token) {
  if (!token) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const good = sign(payload);
  if (good.length !== sig.length || !crypto.timingSafeEqual(Buffer.from(good), Buffer.from(sig))) return false;
  try { return JSON.parse(Buffer.from(payload, "base64url").toString()).exp > Date.now(); } catch { return false; }
}
function safeEqual(a, b) {
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}
const attempts = new Map();
function tooMany(ip) {
  const now = Date.now();
  const list = (attempts.get(ip) || []).filter((t) => now - t < 15 * 60e3);
  attempts.set(ip, list);
  return list.length >= 10;
}

// ---------- app ----------
const app = express();
app.set("trust proxy", 1);
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (_req, res) => res.json({ ok: true, db: !!col }));

app.get("/api/config", (_req, res) => res.json({ needsPassword: !!APP_PASSWORD }));

app.post("/api/login", (req, res) => {
  if (!APP_PASSWORD) return res.json({ token: makeToken() });
  const ip = req.ip;
  if (tooMany(ip)) return res.status(429).json({ error: "Muitas tentativas. Espere 15 minutos." });
  const pw = String(req.body?.password || "");
  if (!safeEqual(pw, APP_PASSWORD)) {
    attempts.get(ip).push(Date.now());
    return res.status(401).json({ error: "Senha incorreta." });
  }
  attempts.delete(ip);
  res.json({ token: makeToken() });
});

function auth(req, res, next) {
  if (!APP_PASSWORD) return next();
  const t = (req.headers.authorization || "").replace(/^Bearer /, "");
  if (!verify(t)) return res.status(401).json({ error: "Sessão expirada." });
  next();
}

app.get("/api/progress", auth, async (_req, res) => {
  try { res.json({ data: await load("me") }); }
  catch (e) { console.error(e); res.status(500).json({ error: "Erro ao carregar." }); }
});

app.put("/api/progress", auth, async (req, res) => {
  const data = req.body?.data;
  if (!data || typeof data !== "object" || Array.isArray(data)) return res.status(400).json({ error: "Dados inválidos." });
  try { await save("me", data); res.json({ ok: true }); }
  catch (e) { console.error(e); res.status(500).json({ error: "Erro ao salvar." }); }
});

const dist = path.join(__dirname, "..", "client", "dist");
app.use(express.static(dist, {
  setHeaders(res, file) {
    if (file.endsWith("index.html")) res.setHeader("Cache-Control", "no-cache");
  },
}));
app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(dist, "index.html")));

connect()
  .catch((e) => console.error("Falha ao conectar no MongoDB:", e.message))
  .finally(() => app.listen(PORT, () => console.log(`InglesApp na porta ${PORT}`)));
