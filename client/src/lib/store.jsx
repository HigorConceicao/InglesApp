import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { api, today, addDays, INTERVALS, setRate } from "./core.js";

export const DEFAULT = {
  done: [],                // day indexes finished
  xp: 0,
  streak: { count: 0, best: 0, last: null },
  day: { date: null, xp: 0 },
  goal: 30,
  rate: 1,
  words: {},               // en -> { pt, box, due, src, added }
  quiz: {},                // quiz id -> best score
  spoken: {},              // sentence -> true
  history: {},             // date -> xp
};

const LS = "inglesapp-progress";
const Ctx = createContext(null);

export function ProgressProvider({ children, onAuthError }) {
  const [p, setP] = useState(() => {
    try { return { ...DEFAULT, ...JSON.parse(localStorage.getItem(LS) || "{}") }; } catch { return DEFAULT; }
  });
  const [sync, setSync] = useState("loading"); // loading | saved | saving | offline
  const timer = useRef(null);
  const loaded = useRef(false);

  useEffect(() => {
    api("/api/progress")
      .then(({ data }) => {
        if (data) setP({ ...DEFAULT, ...data });
        loaded.current = true;
        setSync("saved");
      })
      .catch((e) => {
        if (e.status === 401) onAuthError?.();
        loaded.current = true;
        setSync("offline");
      });
  }, [onAuthError]);

  useEffect(() => { setRate(p.rate || 1); }, [p.rate]);

  const persist = useCallback((next) => {
    try { localStorage.setItem(LS, JSON.stringify(next)); } catch {}
    if (!loaded.current) return;
    clearTimeout(timer.current);
    setSync("saving");
    timer.current = setTimeout(() => {
      api("/api/progress", { method: "PUT", body: JSON.stringify({ data: next }) })
        .then(() => setSync("saved"))
        .catch((e) => { if (e.status === 401) onAuthError?.(); setSync("offline"); });
    }, 700);
  }, [onAuthError]);

  const update = useCallback((fn) => {
    setP((prev) => { const next = fn(structuredClone(prev)); persist(next); return next; });
  }, [persist]);

  const value = { p, sync, update };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useProgress = () => useContext(Ctx);

// ---------- mutations (pure, used inside update) ----------
export function gainXp(s, n) {
  if (!n) return s;
  const d = today();
  s.xp += n;
  s.day = s.day?.date === d ? { date: d, xp: s.day.xp + n } : { date: d, xp: n };
  s.history = { ...(s.history || {}), [d]: (s.history?.[d] || 0) + n };
  if (s.streak.last !== d) {
    s.streak.count = s.streak.last === addDays(d, -1) ? s.streak.count + 1 : 1;
    s.streak.last = d;
    s.streak.best = Math.max(s.streak.best || 0, s.streak.count);
  }
  return s;
}

export function addWord(s, en, pt, src) {
  const k = en.toLowerCase();
  if (!s.words[k]) s.words[k] = { en, pt, box: 0, due: today(), src: src || "", added: today() };
  return s;
}

export function reviewWord(s, k, ok) {
  const c = s.words[k];
  if (!c) return s;
  c.box = ok ? Math.min((c.box || 0) + 1, INTERVALS.length - 1) : 0;
  c.due = addDays(today(), INTERVALS[c.box]);
  return s;
}

// derived
export function currentStreak(p) {
  const d = today();
  if (p.streak.last === d || p.streak.last === addDays(d, -1)) return p.streak.count;
  return 0;
}
export const todayXp = (p) => (p.day?.date === today() ? p.day.xp : 0);
export function nextDay(p, total = 100) {
  for (let i = 0; i < total; i++) if (!p.done.includes(i)) return i;
  return total - 1;
}
