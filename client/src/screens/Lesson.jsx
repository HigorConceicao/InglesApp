import { useEffect, useState } from "react";
import { X, Mic, Check, Copy, PartyPopper, Volume2 } from "lucide-react";
import { loadData, say, listen, canListen, similarity } from "../lib/core.js";
import { useProgress, gainXp, addWord } from "../lib/store.jsx";
import { Speak, TapText, useToast } from "../components/ui.jsx";
import Practice from "./Practice.jsx";

const STEPS = ["Palavras", "Preposições", "Exemplos", "Textos", "Praticar", "Falar", "Escrever"];
const TENSES = [["pres", "Presente"], ["past", "Passado"], ["fut", "Futuro"]];
const TXT = ["Presente", "Passado", "Futuro"];

function Chip({ en, pt }) {
  return (
    <button type="button" onClick={() => say(en)} className="card flex items-center gap-2 px-3 py-2.5 text-left active:scale-[.98]">
      <Volume2 size={18} className="shrink-0 text-brand" />
      <span className="min-w-0"><span className="block font-extrabold leading-tight">{en}</span><span className="block text-[13px] font-semibold text-mute">{pt}</span></span>
    </button>
  );
}

export default function Lesson({ idx, go }) {
  const { p, update } = useProgress();
  const toast = useToast();
  const [plan, setPlan] = useState(null);
  const [step, setStep] = useState(0);
  const [finished, setFinished] = useState(null);
  useEffect(() => { loadData("lessons").then(setPlan); }, []);
  useEffect(() => { setStep(0); setFinished(null); window.scrollTo(0, 0); }, [idx]);
  useEffect(() => { window.scrollTo(0, 0); }, [step]);
  const d = plan?.[idx];
  if (!d) return <div className="p-10 text-center font-bold text-mute">Carregando…</div>;
  const src = `Dia ${idx + 1} · ${d.v}`;
  const done = p.done.includes(idx);

  function complete() {
    update((s) => {
      if (!s.done.includes(idx)) { s.done.push(idx); gainXp(s, 20); }
      [...d.n, ...d.a].forEach(([en, pt]) => addWord(s, en, pt, src));
      return s;
    });
    setFinished({ xp: done ? 0 : 20 });
  }

  if (finished) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
        <div className="anim-pop flex h-28 w-28 items-center justify-center rounded-full bg-gold text-white shadow-[0_6px_0_#d9a000]"><PartyPopper size={56} /></div>
        <h1 className="mt-6 text-[30px] font-black">Dia {idx + 1} concluído!</h1>
        <p className="mt-2 text-[17px] font-semibold text-mute">Você aprendeu <b className="text-ink">{d.v}</b>. As 20 palavras do dia entraram na sua revisão.</p>
        {finished.xp > 0 && <div className="mt-5 rounded-2xl border-2 border-gold px-5 py-3 text-[20px] font-black text-gold">+{finished.xp} XP</div>}
        <div className="mt-8 w-full max-w-sm space-y-3">
          {idx + 1 < plan.length && <button type="button" className="btn btn-primary w-full" onClick={() => go(`lesson/${idx + 1}`)}>PRÓXIMO DIA: {plan[idx + 1].v.toUpperCase()}</button>}
          <button type="button" className="btn btn-ghost w-full" onClick={() => go("path")}>VOLTAR À TRILHA</button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-dvh max-w-xl">
      <header className="safe-t sticky top-0 z-20 bg-bg/95 backdrop-blur">
        <div className="flex items-center gap-2 px-3 pt-2">
          <button type="button" onClick={() => go("path")} aria-label="Fechar aula" className="flex h-10 w-10 items-center justify-center rounded-full text-mute hover:bg-line"><X size={26} strokeWidth={2.6} /></button>
          <div className="flex flex-1 gap-1.5">
            {STEPS.map((s, k) => <div key={s} className={`h-3 flex-1 rounded-full transition ${k <= step ? "bg-ok" : "bg-line"}`} />)}
          </div>
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-2.5">
          {STEPS.map((s, k) => (
            <button key={s} type="button" onClick={() => setStep(k)}
              className={`shrink-0 rounded-full border-2 px-3.5 py-1.5 text-[13px] font-extrabold ${k === step ? "border-brand bg-brand text-white" : "border-line bg-card text-mute"}`}>{k + 1}. {s}</button>
          ))}
        </div>
      </header>

      <main className="px-4 pb-32">
        {step !== 4 && (
          <div className="mb-4 mt-2">
            <div className="text-[13px] font-extrabold uppercase tracking-wider text-mute">Dia {idx + 1} · {d.irr ? "irregular" : "regular"}</div>
            <div className="flex items-center gap-1"><h1 className="text-[34px] font-black leading-tight">{d.v}</h1><Speak text={d.v} size={22} /></div>
            <div className="text-[17px] font-bold text-mute">{d.pt}</div>
            <div className="mt-3 grid grid-cols-4 gap-2 text-center">
              {[["Presente", d.forms[0]], ["he/she/it", d.forms[1]], ["Passado", d.forms[2]], ["Particípio", d.forms[3]]].map(([l, f]) => (
                <button key={l} type="button" onClick={() => say(f.split("/")[0])} className="card px-1 py-2">
                  <div className="text-[11px] font-extrabold uppercase text-mute">{l}</div>
                  <div className="text-[15px] font-black text-brand">{f}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 0 && (
          <div className="space-y-5">
            <section><h2 className="mb-2 text-[18px] font-black">10 substantivos</h2><div className="grid grid-cols-2 gap-2">{d.n.map(([e, t]) => <Chip key={e} en={e} pt={t} />)}</div></section>
            <section><h2 className="mb-2 text-[18px] font-black">10 adjetivos</h2><div className="grid grid-cols-2 gap-2">{d.a.map(([e, t]) => <Chip key={e} en={e} pt={t} />)}</div></section>
            <section><h2 className="mb-2 text-[18px] font-black">Advérbios</h2><div className="grid grid-cols-2 gap-2">{d.d.map(([e, t]) => <Chip key={e} en={e} pt={t} />)}</div></section>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-3">
            {d.p.map(([ph, pt, ex]) => (
              <div key={ph} className="card p-4">
                <div className="flex items-center gap-1"><span className="text-[20px] font-black text-brand">{ph}</span><Speak text={ph.replace(/\s*\(.*\)/, "")} /></div>
                <div className="font-semibold text-mute">{pt}</div>
                <div className="mt-2 flex items-start gap-1 rounded-xl bg-brand-soft p-3 text-[17px] font-bold"><TapText text={ex} src={src} className="flex-1" /><Speak text={ex} size={16} /></div>
              </div>
            ))}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            {TENSES.map(([k, label]) => {
              const s = d.ex[k];
              const rows = [["Afirmação", [s[0], s[1]]], ["Negação", [s[2], s[3]]], ["Pergunta", [s[4], s[5]]]];
              return (
                <section key={k} className="card overflow-hidden">
                  <h2 className="bg-brand-soft px-4 py-2.5 text-[17px] font-black text-brand">{label}</h2>
                  <div className="divide-y-2 divide-line">
                    {rows.map(([lab, xs]) => (
                      <div key={lab} className="px-4 py-3">
                        <div className="text-[12px] font-extrabold uppercase tracking-wider text-mute">{lab}</div>
                        {[...new Set(xs)].map((x) => <div key={x} className="mt-1 flex items-start gap-1 text-[17px] font-bold"><TapText text={x} src={src} className="flex-1" /><Speak text={x} size={16} /></div>)}
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <p className="rounded-2xl bg-sky/12 px-4 py-3 text-[14px] font-bold text-sky">Toque em qualquer palavra para ouvir e ver a tradução. Você pode salvá-la para revisar.</p>
            {d.t.map((x, j) => (
              <article key={j} className="card p-5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="rounded-full bg-brand-soft px-3 py-1 text-[12px] font-extrabold uppercase tracking-wider text-brand">Texto {j + 1} · {TXT[j]}</span>
                  <div className="flex"><Speak text={x} /><Speak text={x} slow /></div>
                </div>
                <p className="text-[19px] font-semibold leading-[1.75]"><TapText text={x} src={src} /></p>
              </article>
            ))}
          </div>
        )}

        {step === 4 && (
          <Practice d={d} onFinish={(ok, total) => {
            const key = `d${idx}`; const prev = p.quiz[key] || 0; const gain = Math.max(0, ok - prev) * 2;
            update((s) => { s.quiz[key] = Math.max(prev, ok); return gainXp(s, gain); });
            toast(`${ok} de ${total} de primeira${gain ? ` · +${gain} XP` : ""}`, "ok");
            setStep(5);
          }} />
        )}

        {step === 5 && <Speaking d={d} />}

        {step === 6 && <Writing d={d} idx={idx} />}
      </main>

      {step !== 4 && (
        <div className="safe-b fixed inset-x-0 bottom-0 z-20 border-t-2 border-line bg-bg/95 px-4 pt-3 backdrop-blur">
          <div className="mx-auto max-w-xl">
            {step < 6
              ? <button type="button" className="btn btn-primary w-full text-[16px]" onClick={() => setStep(step + 1)}>CONTINUAR</button>
              : <button type="button" className="btn btn-ok w-full text-[16px]" onClick={complete}>{done ? "CONCLUÍDO ✓ · VOLTAR" : "CONCLUIR DIA · +20 XP"}</button>}
          </div>
        </div>
      )}
    </div>
  );
}

function Speaking({ d }) {
  const { p, update } = useProgress();
  const toast = useToast();
  const list = [...new Set([d.ex.pres[0], d.ex.pres[1], d.ex.past[0], d.ex.fut[0], d.ex.pres[4], d.ex.past[5]])];
  const [busy, setBusy] = useState(null);
  const [res, setRes] = useState({});
  const ok = canListen();
  async function rec(s) {
    setBusy(s);
    try {
      const alts = await listen();
      const best = alts.reduce((m, a) => Math.max(m, similarity(s, a)), 0);
      setRes((r) => ({ ...r, [s]: { score: best, heard: alts[0] || "" } }));
      if (best >= 0.8) {
        const first = !p.spoken?.[s];
        update((st) => { st.spoken = { ...(st.spoken || {}), [s]: true }; return first ? gainXp(st, 3) : st; });
        toast(first ? "Perfeito! +3 XP" : "Perfeito!", "ok");
      }
    } catch (e) {
      toast(e.message === "not-allowed" ? "Permita o uso do microfone." : "Não consegui ouvir. Tente de novo.", "bad");
    }
    setBusy(null);
  }
  return (
    <div className="space-y-3">
      <p className="rounded-2xl bg-sky/12 px-4 py-3 text-[14px] font-bold text-sky">
        {ok ? "Ouça a frase, toque no microfone e repita em voz alta." : "Seu navegador não reconhece voz. Use o Chrome (Android/computador) ou o Safari (iPhone). Você ainda pode ouvir e repetir."}
      </p>
      {list.map((s) => {
        const r = res[s]; const good = r && r.score >= 0.8; const doneBefore = p.spoken?.[s];
        return (
          <div key={s} className={`card p-4 ${good ? "!border-ok" : ""}`}>
            <div className="text-[18px] font-bold">{s}</div>
            {r && <div className={`mt-1 text-[14px] font-bold ${good ? "text-ok" : "text-bad"}`}>{good ? "Ótimo!" : "Quase."} Ouvi: “{r.heard || "…"}” · {Math.round(r.score * 100)}%</div>}
            <div className="mt-3 flex items-center gap-2">
              <button type="button" className="btn btn-ghost h-12 min-h-0 px-4" onClick={() => say(s)} aria-label="Ouvir"><Volume2 size={20} /></button>
              {ok && (
                <button type="button" disabled={!!busy} onClick={() => rec(s)} className={`btn h-12 min-h-0 flex-1 ${busy === s ? "btn-bad" : "btn-primary"}`}>
                  <Mic size={20} />{busy === s ? "Ouvindo…" : "Falar"}
                </button>
              )}
              {(good || doneBefore) && <Check className="text-ok" strokeWidth={3.5} />}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Writing({ d, idx }) {
  const { p, update } = useProgress();
  const toast = useToast();
  const text = p.writing?.[idx] || "";
  const prompts = [
    <>Uma frase no <b>presente</b> com <i>{d.v}</i> e <i>{d.n[3][0]}</i>.</>,
    <>Uma frase no <b>passado</b> com <i>{d.forms[2]}</i> e <i>{d.a[2][0]}</i>.</>,
    <>Uma pergunta no <b>futuro</b> com <i>will {d.v}</i>.</>,
  ];
  async function copy() {
    const msg = `Corrija minhas frases do Dia ${idx + 1} (${d.v}):\n${text}`;
    try { await navigator.clipboard.writeText(msg); toast("Copiado! Cole no chat do Claude.", "ok"); } catch { toast("Não foi possível copiar.", "bad"); }
  }
  return (
    <div className="space-y-4">
      <div className="card p-4">
        <h2 className="text-[18px] font-black">Escreva você mesmo</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-[16px] font-semibold">{prompts.map((x, k) => <li key={k}>{x}</li>)}</ol>
      </div>
      <textarea rows={6} value={text} onChange={(e) => { const v = e.target.value; update((s) => { s.writing = { ...(s.writing || {}), [idx]: v }; return s; }); }}
        placeholder="Escreva suas 3 frases aqui…" className="w-full rounded-2xl border-2 border-line bg-card px-4 py-3 text-[17px] font-semibold outline-none focus:border-brand" />
      <button type="button" disabled={!text.trim()} onClick={copy} className="btn btn-ghost w-full"><Copy size={20} />Copiar para o Claude corrigir</button>
      <p className="text-center text-[13px] font-semibold text-mute">O texto fica salvo automaticamente.</p>
    </div>
  );
}
