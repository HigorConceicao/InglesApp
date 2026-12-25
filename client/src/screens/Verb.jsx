import { useEffect, useState } from "react";
import { ChevronLeft, GraduationCap } from "lucide-react";
import { loadData, say } from "../lib/core.js";
import { Speak, TapText, Seg } from "../components/ui.jsx";

const P = ["I", "you", "he/she/it", "we", "they"];
const Q = ["I", "you", "he", "we", "they"];
const cap = (s) => s[0].toUpperCase() + s.slice(1);

function rows(v, mode) {
  if (v.v === "be") {
    const pres = ["am", "are", "is", "are", "are"], past = ["was", "were", "was", "were", "were"];
    const presN = ["am not", "aren't", "isn't", "aren't", "aren't"], pastN = ["wasn't", "weren't", "wasn't", "weren't", "weren't"];
    return P.map((p, i) => mode === "a" ? [p, `${p === "he/she/it" ? "he" : p} ${pres[i]}`, `${Q[i]} ${past[i]}`, `${Q[i]} will be`]
      : mode === "n" ? [p, `${Q[i]} ${presN[i]}`, `${Q[i]} ${pastN[i]}`, `${Q[i]} won't be`]
      : [p, `${cap(pres[i])} ${Q[i]}?`, `${cap(past[i])} ${Q[i]}?`, `Will ${Q[i]} be?`]);
  }
  return P.map((p, i) => {
    const he = i === 2, s = Q[i];
    if (mode === "a") return [p, `${s} ${he ? v.s3 : v.v}`, `${s} ${v.past}`, `${s} will ${v.v}`];
    if (mode === "n") return [p, `${s} ${he ? "doesn't" : "don't"} ${v.v}`, `${s} didn't ${v.v}`, `${s} won't ${v.v}`];
    return [p, `${he ? "Does" : "Do"} ${s} ${v.v}?`, `Did ${s} ${v.v}?`, `Will ${s} ${v.v}?`];
  });
}

export default function Verb({ name, go }) {
  const [verbs, setVerbs] = useState(null);
  const [dlg, setDlg] = useState(null);
  const [plan, setPlan] = useState(null);
  const [mode, setMode] = useState("a");
  useEffect(() => { loadData("verbs").then(setVerbs); loadData("dialogs").then(setDlg).catch(() => {}); loadData("lessons").then(setPlan).catch(() => {}); }, []);
  const v = verbs?.find((x) => x.v === name);
  if (!verbs) return <div className="p-10 text-center font-bold text-mute">Carregando…</div>;
  if (!v) return <div className="p-10 text-center font-bold text-mute">Verbo não encontrado.</div>;
  const day = plan ? plan.findIndex((d) => d.v === v.v) : -1;
  const src = `Verbo ${v.v}`;
  return (
    <main className="mx-auto max-w-xl">
      <header className="safe-t sticky top-0 z-20 border-b-2 border-line bg-bg/90 backdrop-blur">
        <div className="flex h-14 items-center gap-1 px-2">
          <button type="button" onClick={() => go("verbs")} aria-label="Voltar" className="flex h-10 w-10 items-center justify-center rounded-full text-mute hover:bg-line"><ChevronLeft size={28} /></button>
          <div className="text-[17px] font-black">{v.v}</div>
        </div>
      </header>
      <div className="space-y-4 px-4 pt-4">
        <section className="card p-5">
          <div className="flex items-center gap-1"><h1 className="text-[36px] font-black leading-none">{v.v}</h1><Speak text={v.v} size={22} /></div>
          <div className="mt-1 text-[18px] font-bold text-mute">{v.pt}{v.irr ? " · irregular" : ""}</div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[["he/she/it", v.s3], ["Passado", v.past], ["Particípio", v.pp]].map(([l, f]) => (
              <button key={l} type="button" onClick={() => say(f.split("/")[0])} className="rounded-2xl bg-brand-soft py-2.5">
                <div className="text-[11px] font-extrabold uppercase text-mute">{l}</div><div className="text-[17px] font-black text-brand">{f}</div>
              </button>
            ))}
          </div>
          <p className="mt-4 flex items-start gap-1 text-[17px] font-bold"><TapText text={v.ex} src={src} className="flex-1" /><Speak text={v.ex} size={16} /></p>
          {day >= 0 && <button type="button" onClick={() => go(`lesson/${day}`)} className="btn btn-primary mt-4 w-full"><GraduationCap size={20} />ABRIR AULA (DIA {day + 1})</button>}
        </section>

        <section className="card overflow-hidden">
          <div className="p-3"><Seg value={mode} onChange={setMode} items={[["a", "Afirmação"], ["n", "Negação"], ["q", "Pergunta"]]} /></div>
          <div className="no-scrollbar overflow-x-auto">
            <table className="w-full text-left text-[15px]">
              <thead><tr className="text-[12px] font-extrabold uppercase text-mute"><th className="px-3 py-2">Pessoa</th><th className="px-3 py-2">Presente</th><th className="px-3 py-2">Passado</th><th className="px-3 py-2">Futuro</th></tr></thead>
              <tbody>
                {rows(v, mode).map((r) => (
                  <tr key={r[0]} className="border-t-2 border-line">
                    <td className="px-3 py-2.5 font-extrabold text-mute">{r[0]}</td>
                    {r.slice(1).map((c) => <td key={c} className="px-3 py-2.5"><button type="button" onClick={() => say(c)} className="text-left font-bold hover:text-brand">{c}</button></td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {v.combos && (
          <section className="card p-4">
            <h2 className="text-[18px] font-black">Combinações</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {[...v.combos.a, ...v.combos.n].map(([e, t]) => (
                <button key={e} type="button" onClick={() => say(e)} className="rounded-xl bg-brand-soft px-3 py-2 text-left">
                  <div className="font-extrabold text-brand">{e}</div><div className="text-[13px] font-semibold text-mute">{t}</div>
                </button>
              ))}
            </div>
          </section>
        )}

        <section className="card p-4">
          <h2 className="text-[18px] font-black">Preposições</h2>
          <div className="mt-2 space-y-3">
            {v.preps.map(([ph, pt, ex]) => (
              <div key={ph}>
                <div className="font-black text-brand">{ph} <span className="font-semibold text-mute">· {pt}</span></div>
                <div className="flex items-start gap-1 font-bold"><TapText text={ex} src={src} className="flex-1" /><Speak text={ex} size={16} /></div>
              </div>
            ))}
          </div>
        </section>

        {v.adv.length > 0 && (
          <section className="card p-4">
            <h2 className="text-[18px] font-black">Advérbios</h2>
            <div className="mt-2 space-y-3">
              {v.adv.map(([a, pt, ex]) => (
                <div key={a}>
                  <div className="font-black text-brand">{a} <span className="font-semibold text-mute">· {pt}</span></div>
                  <div className="flex items-start gap-1 font-bold"><TapText text={ex} src={src} className="flex-1" /><Speak text={ex} size={16} /></div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="card p-4">
          <h2 className="text-[18px] font-black">10 diálogos do dia a dia</h2>
          {!dlg && <p className="mt-2 font-bold text-mute">Carregando…</p>}
          <ol className="mt-3 space-y-4">
            {(dlg?.[v.v] || []).map(([q, a], k) => (
              <li key={k} className="rounded-2xl bg-bg p-3">
                <div className="flex items-start gap-2"><span className="mt-0.5 rounded-lg bg-brand px-2 text-[13px] font-black text-white">Q</span><TapText text={q} src={src} className="flex-1 font-bold" /><Speak text={q} size={16} /></div>
                <div className="mt-2 flex items-start gap-2"><span className="mt-0.5 rounded-lg bg-ok px-2 text-[13px] font-black text-white">A</span><TapText text={a} src={src} className="flex-1 font-semibold" /><Speak text={a} size={16} /></div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </main>
  );
}
