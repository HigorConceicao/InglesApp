import { useEffect, useState } from "react";
import { ChevronLeft, Plus, Check, Trash2, Search } from "lucide-react";
import { loadData, say, today } from "../lib/core.js";
import { useProgress, addWord } from "../lib/store.jsx";
import { Seg, useToast } from "../components/ui.jsx";

export default function Words({ go, tab: initial }) {
  const [tab, setTab] = useState(initial === "adj" || initial === "nou" ? initial : "mine");
  const [data, setData] = useState(null);
  const [q, setQ] = useState("");
  const { p, update } = useProgress();
  const toast = useToast();
  useEffect(() => { loadData("words").then(setData); }, []);
  const s = q.trim().toLowerCase();
  const match = (e, t) => !s || e.toLowerCase().includes(s) || t.toLowerCase().includes(s);
  const mine = Object.entries(p.words).sort((a, b) => (b[1].added || "").localeCompare(a[1].added || "")).filter(([, c]) => match(c.en, c.pt));

  function Row({ en, pt, extra, right }) {
    return (
      <div className="flex items-center gap-2 px-4 py-2.5">
        <button type="button" onClick={() => say(en)} className="min-w-0 flex-1 text-left">
          <div className="text-[17px] font-black">{en}</div>
          <div className="text-[14px] font-semibold text-mute">{pt}{extra}</div>
        </button>
        {right}
      </div>
    );
  }
  const saveBtn = (en, pt, src) => {
    const has = p.words[en.toLowerCase()];
    return (
      <button type="button" disabled={!!has} aria-label={has ? "Já salva" : `Salvar ${en}`} onClick={() => { update((st) => addWord(st, en, pt, src)); toast("Salva", "ok"); }}
        className={`flex h-10 w-10 items-center justify-center rounded-full ${has ? "text-ok" : "bg-brand-soft text-brand"}`}>{has ? <Check strokeWidth={3} /> : <Plus strokeWidth={3} />}</button>
    );
  };

  return (
    <main className="mx-auto max-w-xl">
      <header className="safe-t sticky top-0 z-20 border-b-2 border-line bg-bg/90 backdrop-blur">
        <div className="flex h-14 items-center gap-1 px-2">
          <button type="button" onClick={() => go("profile")} aria-label="Voltar" className="flex h-10 w-10 items-center justify-center rounded-full text-mute hover:bg-line"><ChevronLeft size={28} /></button>
          <div className="text-[17px] font-black">Palavras</div>
        </div>
      </header>
      <div className="space-y-3 px-4 pt-3">
        <Seg value={tab} onChange={setTab} items={[["mine", `Minhas (${Object.keys(p.words).length})`], ["adj", "100 adjetivos"], ["nou", "100 substantivos"]]} />
        <label className="flex items-center gap-2 rounded-2xl border-2 border-line bg-card px-4 focus-within:border-brand">
          <Search size={20} className="text-mute" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar" className="h-12 flex-1 bg-transparent font-bold outline-none" />
        </label>

        {tab === "mine" && (
          <div className="card divide-y-2 divide-line overflow-hidden">
            {!mine.length && <p className="p-6 text-center font-bold text-mute">Nenhuma palavra ainda. Toque em palavras dos textos e salve, ou conclua um dia da trilha.</p>}
            {mine.map(([k, c]) => (
              <Row key={k} en={c.en} pt={c.pt} extra={<span className="block text-[12px]">{c.src}{c.due > today() ? ` · revisar em ${c.due.split("-").reverse().slice(0, 2).join("/")}` : " · revisar hoje"}</span>}
                right={<button type="button" aria-label={`Remover ${c.en}`} onClick={() => { update((st) => { delete st.words[k]; return st; }); }} className="flex h-10 w-10 items-center justify-center rounded-full text-mute hover:bg-bad/10 hover:text-bad"><Trash2 size={20} /></button>} />
            ))}
          </div>
        )}

        {tab !== "mine" && data && (tab === "adj" ? data.adj : data.nou).map(([group, list]) => {
          const items = list.filter(([e, t]) => match(e, t));
          if (!items.length) return null;
          return (
            <section key={group}>
              <h2 className="mb-2 mt-2 text-[15px] font-black uppercase tracking-wider text-mute">{group}</h2>
              <div className="card divide-y-2 divide-line overflow-hidden">
                {items.map(([e, t, unc]) => <Row key={e} en={e} pt={t} extra={unc ? " · incontável" : ""} right={saveBtn(e, t, tab === "adj" ? "Adjetivos" : "Substantivos")} />)}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
