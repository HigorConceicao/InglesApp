import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Volume2, X, Plus, Check, Snail, Flame, Gem, Home, Map, Repeat, BookOpen, User } from "lucide-react";
import { say, translate, loadData } from "../lib/core.js";
import { useProgress, addWord } from "../lib/store.jsx";

// ---------- small pieces ----------
export function Speak({ text, size = 18, className = "", slow }) {
  return (
    <button type="button" aria-label={`Ouvir: ${text}`} onClick={(e) => { e.stopPropagation(); say(text, slow ? 0.65 : undefined); }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full text-brand hover:bg-brand-soft active:scale-90 transition ${className}`}
      style={{ width: size + 16, height: size + 16 }}>
      <Volume2 size={size} strokeWidth={2.5} />
    </button>
  );
}

export function Ring({ value, max, size = 64, stroke = 8, color = "var(--color-brand)", children }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, max ? value / max : 0));
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct)} style={{ transition: "stroke-dashoffset .5s" }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}

export function Bar({ value, max, color = "bg-brand" }) {
  const pct = Math.max(0, Math.min(100, max ? (value / max) * 100 : 0));
  return (
    <div className="h-3.5 w-full overflow-hidden rounded-full bg-line">
      <div className={`h-full rounded-full ${color} transition-all duration-500`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Pill({ icon: Icon, value, color, label }) {
  return (
    <div className="flex items-center gap-1 font-extrabold" style={{ color }} aria-label={label} title={label}>
      <Icon size={22} strokeWidth={2.6} fill="currentColor" fillOpacity={0.2} />
      <span className="text-[17px]">{value}</span>
    </div>
  );
}

export function Seg({ items, value, onChange }) {
  return (
    <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-2xl bg-line/60 p-1">
      {items.map(([k, label]) => (
        <button key={k} type="button" onClick={() => onChange(k)}
          className={`min-h-10 shrink-0 grow rounded-xl px-3 text-[14px] font-extrabold transition ${value === k ? "bg-card text-brand shadow-sm" : "text-mute"}`}>
          {label}
        </button>
      ))}
    </div>
  );
}

export function TopBar({ title, onBack, right }) {
  return (
    <header className="safe-t sticky top-0 z-20 border-b-2 border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-xl items-center gap-2 px-3">
        {onBack && (
          <button type="button" onClick={onBack} aria-label="Voltar" className="flex h-10 w-10 items-center justify-center rounded-full text-mute hover:bg-line">
            <X size={24} strokeWidth={2.6} />
          </button>
        )}
        <div className="min-w-0 flex-1 truncate text-[17px] font-extrabold">{title}</div>
        {right}
      </div>
    </header>
  );
}

// ---------- toast ----------
const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }) {
  const [t, setT] = useState(null);
  useEffect(() => { if (!t) return; const h = setTimeout(() => setT(null), 2600); return () => clearTimeout(h); }, [t]);
  return (
    <ToastCtx.Provider value={(msg, tone = "brand") => setT({ msg, tone, id: Date.now() })}>
      {children}
      {t && (
        <div key={t.id} role="status" className="anim-pop pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
          <div className={`rounded-2xl px-4 py-3 text-[15px] font-extrabold text-white shadow-lg ${t.tone === "ok" ? "bg-ok" : t.tone === "bad" ? "bg-bad" : "bg-brand"}`}>{t.msg}</div>
        </div>
      )}
    </ToastCtx.Provider>
  );
}

// ---------- tappable words + bottom sheet ----------
const WordCtx = createContext(null);
export const useWord = () => useContext(WordCtx);

export function WordProvider({ children }) {
  const [dict, setDict] = useState(null);
  const [w, setW] = useState(null);
  const { p, update } = useProgress();
  const toast = useToast();
  useEffect(() => { loadData("dict").then(setDict).catch(() => {}); }, []);
  const open = (word, src) => { const clean = word.replace(/^['’]+|['’]+$/g, ""); say(clean); setW({ word: clean, src }); };
  const tr = w ? translate(dict, w.word) : "";
  const saved = w && p.words[w.word.toLowerCase()];
  const value = useMemo(() => ({ open, dict, current: w?.word }), [dict, w]); // eslint-disable-line
  return (
    <WordCtx.Provider value={value}>
      {children}
      {w && (
        <div className="fixed inset-0 z-40" onClick={() => setW(null)}>
          <div className="absolute inset-0 bg-black/25" />
          <div role="dialog" aria-label={`Palavra ${w.word}`} onClick={(e) => e.stopPropagation()}
            className="anim-up safe-b absolute inset-x-0 bottom-0 mx-auto max-w-xl rounded-t-[28px] border-2 border-b-0 border-line bg-card px-5 pt-3">
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-line" />
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <div className="text-[28px] font-black leading-tight">{w.word}</div>
                <div className="mt-1 text-[18px] font-semibold text-mute">{tr || "Sem tradução para esta palavra."}</div>
              </div>
              <button type="button" onClick={() => setW(null)} aria-label="Fechar" className="flex h-10 w-10 items-center justify-center rounded-full text-mute hover:bg-line"><X size={22} /></button>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2 pb-3">
              <button type="button" className="btn btn-ghost px-2 text-[14px]" onClick={() => say(w.word)}><Volume2 size={20} />Ouvir</button>
              <button type="button" className="btn btn-ghost px-2 text-[14px]" onClick={() => say(w.word, 0.6)}><Snail size={20} />Devagar</button>
              <button type="button" disabled={!tr || !!saved} className={`btn px-2 text-[14px] ${saved ? "btn-ok" : "btn-primary"}`}
                onClick={() => { update((s) => addWord(s, w.word, tr, w.src || "Texto")); toast("Salva em Minhas palavras", "ok"); }}>
                {saved ? <><Check size={20} />Salva</> : <><Plus size={20} />Salvar</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </WordCtx.Provider>
  );
}

export function TapText({ text, src, className = "" }) {
  const { open, current } = useWord();
  const { p } = useProgress();
  const parts = text.split(/([A-Za-z\u00C0-\u00FF'’]+(?:-[A-Za-z]+)*)/);
  return (
    <span className={className}>
      {parts.map((t, i) => i % 2
        ? <span key={i} role="button" tabIndex={0}
            className={`w ${current && current.toLowerCase() === t.replace(/^['’]+|['’]+$/g, "").toLowerCase() ? "on" : ""} ${p.words[t.toLowerCase()] ? "saved" : ""}`}
            onClick={() => open(t, src)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(t, src); } }}>{t}</span>
        : <span key={i}>{t}</span>)}
    </span>
  );
}

// ---------- bottom tabs ----------
export function Tabs({ route, go, due }) {
  const items = [
    ["home", "Início", Home],
    ["path", "Trilha", Map],
    ["review", "Revisar", Repeat],
    ["verbs", "Verbos", BookOpen],
    ["profile", "Perfil", User],
  ];
  return (
    <nav className="safe-b fixed inset-x-0 bottom-0 z-30 border-t-2 border-line bg-card/95 backdrop-blur">
      <div className="mx-auto grid max-w-xl grid-cols-5">
        {items.map(([k, label, Icon]) => {
          const on = route === k;
          return (
            <button key={k} type="button" onClick={() => go(k)} aria-current={on ? "page" : undefined}
              className={`relative flex flex-col items-center gap-0.5 pt-2 pb-1 text-[11px] font-extrabold ${on ? "text-brand" : "text-mute"}`}>
              <span className={`flex h-9 w-12 items-center justify-center rounded-xl ${on ? "bg-brand-soft" : ""}`}>
                <Icon size={24} strokeWidth={on ? 2.8 : 2.3} />
              </span>
              {label}
              {k === "review" && due > 0 && (
                <span className="absolute top-1 right-[calc(50%-24px)] min-w-5 rounded-full bg-bad px-1.5 text-[11px] leading-5 text-white">{due > 99 ? "99+" : due}</span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export { Flame, Gem };
