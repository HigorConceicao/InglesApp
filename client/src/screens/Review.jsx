import { useEffect, useMemo, useState } from "react";
import { X, Repeat, Volume2, ArrowLeftRight, PartyPopper } from "lucide-react";
import { today, isDue, say } from "../lib/core.js";
import { useProgress, gainXp, reviewWord } from "../lib/store.jsx";
import { Bar, TopBar } from "../components/ui.jsx";

const BOXES = ["Nova", "1 dia", "2 dias", "4 dias", "1 semana", "2 semanas", "1 mês", "2 meses"];

export default function Review({ go, session, mode }) {
  const { p } = useProgress();
  const cards = Object.entries(p.words);
  const due = cards.filter(([, c]) => isDue(c, today()));
  if (session) return <Session go={go} mode={mode} />;
  const byBox = BOXES.map((_, b) => cards.filter(([, c]) => (c.box || 0) === b).length);
  return (
    <main className="mx-auto max-w-xl">
      <TopBar title="Revisão" />
      <div className="px-4 pt-4">
        <section className="card p-5 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-sky/15 text-sky"><Repeat size={40} strokeWidth={2.6} /></div>
          <div className="mt-3 text-[34px] font-black">{due.length}</div>
          <div className="font-bold text-mute">palavra{due.length === 1 ? "" : "s"} para revisar hoje · {cards.length} no total</div>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <button type="button" disabled={!cards.length} onClick={() => go("review-session/en")} className="btn btn-primary text-[14px]">EN → PT</button>
            <button type="button" disabled={!cards.length} onClick={() => go("review-session/pt")} className="btn btn-ghost text-[14px]"><ArrowLeftRight size={18} />PT → EN</button>
          </div>
          {!due.length && cards.length > 0 && <p className="mt-3 text-[13px] font-semibold text-mute">Nada vence hoje. Você pode treinar as palavras que vencem primeiro.</p>}
          {!cards.length && <p className="mt-3 text-[14px] font-semibold text-mute">Conclua um dia da trilha ou salve palavras dos textos para começar.</p>}
        </section>
        <section className="card mt-4 p-4">
          <h2 className="font-black">Como a revisão funciona</h2>
          <p className="mt-1 text-[14px] font-semibold text-mute">Cada acerto empurra a palavra para mais longe (1 dia, 2, 4, 1 semana…). Um erro faz ela voltar para hoje.</p>
          <div className="mt-3 space-y-2">
            {BOXES.map((b, k) => (
              <div key={b} className="flex items-center gap-3 text-[13px] font-bold">
                <span className="w-20 shrink-0 text-mute">{b}</span>
                <Bar value={byBox[k]} max={Math.max(1, cards.length)} color={k === 0 ? "bg-bad" : k < 4 ? "bg-gold" : "bg-ok"} />
                <span className="w-8 text-right">{byBox[k]}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

function Session({ go, mode }) {
  const { p, update } = useProgress();
  const ptFirst = mode === "pt";
  const initial = useMemo(() => {
    const all = Object.entries(p.words);
    let list = all.filter(([, c]) => isDue(c, today()));
    if (!list.length) list = all.sort((a, b) => (a[1].due || "").localeCompare(b[1].due || ""));
    return list.sort(() => Math.random() - 0.5).slice(0, 20).map(([k]) => k);
  }, []); // eslint-disable-line
  const [queue, setQueue] = useState(initial);
  const [pos, setPos] = useState(0);
  const [shown, setShown] = useState(false);
  const [right, setRight] = useState(0);
  const [retry] = useState(() => new Set());
  const k = queue[pos];
  const c = k && p.words[k];
  useEffect(() => { if (c && !ptFirst) say(c.en); }, [pos]); // eslint-disable-line

  if (!k) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
        <div className="anim-pop flex h-28 w-28 items-center justify-center rounded-full bg-sky text-white shadow-[0_6px_0_#1a8fd1]"><PartyPopper size={56} /></div>
        <h1 className="mt-6 text-[28px] font-black">Revisão feita!</h1>
        <p className="mt-2 text-[17px] font-semibold text-mute">{right} de {initial.length} certas de primeira · +{right} XP</p>
        <button type="button" className="btn btn-primary mt-8 w-full max-w-sm" onClick={() => go("home")}>VOLTAR AO INÍCIO</button>
      </div>
    );
  }

  function answer(ok) {
    const first = !retry.has(k);
    update((s) => { if (first) reviewWord(s, k, ok); return ok && first ? gainXp(s, 1) : s; });
    if (ok && first) setRight((n) => n + 1);
    if (!ok && first) { retry.add(k); setQueue((q) => [...q, k]); }
    setShown(false); setPos(pos + 1);
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col px-4">
      <div className="safe-t flex items-center gap-3 pt-3">
        <button type="button" onClick={() => go("review")} aria-label="Sair" className="flex h-10 w-10 items-center justify-center rounded-full text-mute hover:bg-line"><X size={26} strokeWidth={2.6} /></button>
        <Bar value={pos} max={queue.length} color="bg-sky" />
      </div>
      <div className="flex flex-1 flex-col items-center justify-center py-6">
        <button type="button" onClick={() => { setShown(true); if (ptFirst) say(c.en); }}
          className="card anim-pop flex min-h-[300px] w-full flex-col items-center justify-center p-6 text-center" key={pos}>
          <div className="text-[12px] font-extrabold uppercase tracking-wider text-mute">{c.src || "Minhas palavras"}</div>
          <div className="mt-3 text-[36px] font-black leading-tight">{ptFirst ? c.pt : c.en}</div>
          {!ptFirst && <span className="mt-2 text-brand" onClick={(e) => { e.stopPropagation(); say(c.en); }}><Volume2 size={28} /></span>}
          {shown
            ? <div className="anim-pop mt-6 border-t-2 border-line pt-5 text-[26px] font-extrabold text-brand">{ptFirst ? c.en : c.pt}</div>
            : <div className="mt-8 text-[14px] font-bold text-mute">Toque para ver a resposta</div>}
        </button>
      </div>
      <div className="safe-b grid grid-cols-2 gap-3 pb-3">
        {shown ? (
          <>
            <button type="button" className="btn btn-bad" onClick={() => answer(false)}>ERREI</button>
            <button type="button" className="btn btn-ok" onClick={() => answer(true)}>ACERTEI</button>
          </>
        ) : (
          <button type="button" className="btn btn-primary col-span-2" onClick={() => { setShown(true); if (ptFirst) say(c.en); }}>MOSTRAR RESPOSTA</button>
        )}
      </div>
    </div>
  );
}
