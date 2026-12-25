import { useMemo, useRef, useState, useEffect } from "react";
import { Check, X, Volume2, Snail, Headphones } from "lucide-react";
import { norm, say, similarity } from "../lib/core.js";
import { Bar } from "../components/ui.jsx";

// Builds the exercise list for one lesson
export function buildItems(d) {
  const items = [];
  d.ec.forEach((e, k) => items.push({
    id: `c${k}`, kind: k < 3 ? "Complete com o verbo" : "Transforme a frase",
    prompt: e[0], answers: e[1], hint: k < 3 ? "Escreva só o verbo." : "Escreva a frase inteira.",
  }));
  d.pe.forEach((e, k) => items.push({ id: `p${k}`, kind: "Complete com a preposição", prompt: e[0], answers: [e[1]], hint: e[2] }));
  d.vq.forEach((e, k) => items.push({ id: `t${k}`, kind: "Traduza para o inglês", prompt: e[0], answers: [e[1]] }));
  [d.ex.pres[1], d.ex.past[0]].forEach((s, k) => items.push({ id: `l${k}`, kind: "Ouça e escreva", listen: s, answers: [s] }));
  // interleave kinds a bit
  const order = [0, 6, 1, 9, 2, 10, 3, 7, 11, 4, 12, 8, 5, 13, 14, 15];
  const sorted = order.map((o) => items[o]).filter(Boolean);
  items.forEach((it) => { if (!sorted.includes(it)) sorted.push(it); });
  return sorted;
}

const isRight = (it, v) => it.listen ? (norm(v) === norm(it.listen) || similarity(it.listen, v) >= 0.9 && norm(v).split(" ").length >= norm(it.listen).split(" ").length - 1) : it.answers.some((a) => norm(a) === norm(v));

export default function Practice({ d, onFinish }) {
  const base = useMemo(() => buildItems(d), [d]);
  const [queue, setQueue] = useState(base);
  const [pos, setPos] = useState(0);
  const [val, setVal] = useState("");
  const [state, setState] = useState(null); // null | "ok" | "bad"
  const [firstTry, setFirstTry] = useState(0);
  const missed = useRef(new Set());
  const input = useRef(null);
  const it = queue[pos];

  useEffect(() => { if (it?.listen) setTimeout(() => say(it.listen), 250); input.current?.focus({ preventScroll: true }); }, [pos, it]);

  if (!it) return null;

  function check() {
    if (!val.trim()) return;
    const ok = isRight(it, val);
    setState(ok ? "ok" : "bad");
    if (ok && !missed.current.has(it.id)) setFirstTry((n) => n + 1);
    if (!ok && !missed.current.has(it.id)) { missed.current.add(it.id); setQueue((q) => [...q, it]); }
  }
  function next() {
    if (pos + 1 >= queue.length) { onFinish(firstTry, base.length); return; }
    setPos(pos + 1); setVal(""); setState(null);
  }

  return (
    <div className="flex min-h-[calc(100dvh-140px)] flex-col">
      <div className="flex items-center gap-3">
        <Bar value={pos} max={queue.length} color="bg-ok" />
        <span className="text-[13px] font-extrabold text-mute">{pos + 1}/{queue.length}</span>
      </div>
      <div className="mt-6 text-[13px] font-extrabold uppercase tracking-wider text-brand">{it.kind}</div>
      {it.listen ? (
        <div className="mt-4 flex items-center gap-3">
          <button type="button" onClick={() => say(it.listen)} aria-label="Ouvir de novo" className="btn btn-primary h-20 w-20 rounded-3xl"><Volume2 size={34} /></button>
          <button type="button" onClick={() => say(it.listen, 0.6)} aria-label="Ouvir devagar" className="btn btn-ghost h-14 w-14 rounded-2xl"><Snail size={24} /></button>
          <span className="flex items-center gap-1 text-[14px] font-bold text-mute"><Headphones size={18} /> Escreva o que ouviu</span>
        </div>
      ) : (
        <p className="mt-3 text-[22px] font-extrabold leading-snug">{it.prompt}</p>
      )}
      {it.hint && <p className="mt-2 text-[15px] font-semibold text-mute">{it.hint}</p>}
      <textarea ref={input} rows={it.listen || it.id.startsWith("c") && +it.id.slice(1) > 2 ? 3 : 1} value={val} disabled={!!state}
        onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); state ? next() : check(); } }}
        autoCapitalize="off" autoCorrect="off" spellCheck={false} placeholder="Digite em inglês"
        className="mt-5 w-full resize-none rounded-2xl border-2 border-line bg-card px-4 py-3.5 text-[18px] font-bold outline-none focus:border-brand disabled:opacity-80" />
      <div className="flex-1" />
      <div className={`-mx-4 mt-6 rounded-t-3xl px-4 pt-4 pb-2 ${state === "ok" ? "bg-ok/15" : state === "bad" ? "bg-bad/12" : ""}`}>
        {state && (
          <div className="anim-pop mb-3 flex gap-3">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white ${state === "ok" ? "bg-ok" : "bg-bad"}`}>{state === "ok" ? <Check strokeWidth={3.5} /> : <X strokeWidth={3.5} />}</div>
            <div>
              <div className={`text-[19px] font-black ${state === "ok" ? "text-ok-dark" : "text-bad"}`}>{state === "ok" ? "Muito bem!" : "Resposta certa:"}</div>
              {state === "bad" && <div className="text-[16px] font-bold">{it.listen || it.answers[0]}</div>}
              {state === "bad" && <div className="text-[13px] font-semibold text-mute">Essa volta no fim para você tentar de novo.</div>}
            </div>
          </div>
        )}
        <button type="button" onClick={state ? next : check} disabled={!state && !val.trim()}
          className={`btn w-full text-[16px] ${state === "bad" ? "btn-bad" : "btn-ok"}`}>
          {state ? "CONTINUAR" : "VERIFICAR"}
        </button>
      </div>
    </div>
  );
}
