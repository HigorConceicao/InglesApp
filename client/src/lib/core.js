// ---------- dates ----------
export const today = () => new Date().toLocaleDateString("sv");
export const addDays = (d, n) => {
  const x = new Date(d + "T12:00:00");
  x.setDate(x.getDate() + n);
  return x.toLocaleDateString("sv");
};

// ---------- api ----------
const TK = "inglesapp-token";
export const getToken = () => { try { return localStorage.getItem(TK) || ""; } catch { return ""; } };
export const setToken = (t) => { try { t ? localStorage.setItem(TK, t) : localStorage.removeItem(TK); } catch {} };

export async function api(path, opts = {}) {
  const res = await fetch(path, {
    ...opts,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}`, ...(opts.headers || {}) },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new Error(body.error || "Erro"); e.status = res.status; throw e; }
  return body;
}

// ---------- data ----------
const cache = {};
export function loadData(name) {
  if (!cache[name]) cache[name] = fetch(`/data/${name}.json`).then((r) => { if (!r.ok) throw new Error(name); return r.json(); });
  return cache[name];
}

// ---------- text ----------
export const norm = (x) => String(x).toLowerCase()
  .replace(/[’`]/g, "'")
  .replace(/\bdoes not\b/g, "doesn't").replace(/\bdo not\b/g, "don't").replace(/\bdid not\b/g, "didn't")
  .replace(/\bwill not\b/g, "won't").replace(/\bis not\b/g, "isn't").replace(/\bare not\b/g, "aren't")
  .replace(/\bwas not\b/g, "wasn't").replace(/\bwere not\b/g, "weren't").replace(/\bi'll\b/g, "i will")
  .replace(/\bi'm\b/g, "i am")
  .replace(/[.,!?;:"]/g, "").replace(/\s+/g, " ").trim();

export const wkey = (w) => w.toLowerCase().replace(/[’]/g, "'").replace(/^'+|'+$/g, "");
export function translate(dict, w) {
  if (!dict) return "";
  const k = wkey(w);
  return dict[k] || (k.endsWith("'s") ? dict[k.slice(0, -2)] : "") || "";
}

// how close a spoken sentence is to the target (0..1)
export function similarity(target, said) {
  const a = norm(target).split(" ").filter(Boolean);
  const b = new Set(norm(said).split(" ").filter(Boolean));
  if (!a.length) return 0;
  return a.filter((w) => b.has(w)).length / a.length;
}

// ---------- speech ----------
let rate = 1;
export const setRate = (r) => { rate = r; };
export function say(text, r) {
  try {
    const sp = window.speechSynthesis;
    if (!sp) return false;
    sp.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = r || rate;
    const vs = sp.getVoices().filter((v) => /^en[-_]/i.test(v.lang));
    const best = vs.find((v) => /en[-_]US/i.test(v.lang) && /samantha|google|natural|premium|enhanced/i.test(v.name))
      || vs.find((v) => /en[-_]US/i.test(v.lang)) || vs[0];
    if (best) u.voice = best;
    sp.speak(u);
    return true;
  } catch { return false; }
}
export const canListen = () => typeof window !== "undefined" && !!(window.SpeechRecognition || window.webkitSpeechRecognition);
export function listen() {
  return new Promise((resolve, reject) => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return reject(new Error("unsupported"));
    const r = new SR();
    r.lang = "en-US";
    r.interimResults = false;
    r.maxAlternatives = 3;
    let done = false;
    r.onresult = (e) => { done = true; resolve([...e.results[0]].map((x) => x.transcript)); };
    r.onerror = (e) => { if (!done) { done = true; reject(new Error(e.error || "error")); } };
    r.onend = () => { if (!done) { done = true; resolve([]); } };
    r.start();
  });
}

// ---------- spaced repetition ----------
export const INTERVALS = [0, 1, 2, 4, 7, 15, 30, 60];
export const isDue = (card, d = today()) => !card.due || card.due <= d;
