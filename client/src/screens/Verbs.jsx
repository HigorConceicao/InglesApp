import { useEffect, useState } from "react";
import { Search, ChevronRight, Check } from "lucide-react";
import { loadData } from "../lib/core.js";
import { useProgress } from "../lib/store.jsx";
import { TopBar, Seg } from "../components/ui.jsx";

export default function Verbs({ go }) {
  const [verbs, setVerbs] = useState(null);
  const [plan, setPlan] = useState(null);
  const [q, setQ] = useState("");
  const [f, setF] = useState("all");
  const { p } = useProgress();
  useEffect(() => { loadData("verbs").then(setVerbs); loadData("lessons").then(setPlan).catch(() => {}); }, []);
  const doneVerbs = new Set((plan || []).filter((_, i) => p.done.includes(i)).map((d) => d.v));
  const s = q.trim().toLowerCase();
  const list = (verbs || []).filter((v) =>
    (!s || [v.v, v.pt, v.s3, v.past, v.pp].join(" ").toLowerCase().includes(s)) &&
    (f === "all" || (f === "irr" ? v.irr : f === "reg" ? !v.irr : doneVerbs.has(v.v))));
  return (
    <main className="mx-auto max-w-xl">
      <TopBar title="100 verbos" right={<span className="text-[14px] font-bold text-mute">{list.length}</span>} />
      <div className="space-y-3 px-4 pt-3">
        <label className="flex items-center gap-2 rounded-2xl border-2 border-line bg-card px-4 focus-within:border-brand">
          <Search size={20} className="text-mute" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar em inglês ou português" className="h-12 flex-1 bg-transparent font-bold outline-none" />
        </label>
        <Seg value={f} onChange={setF} items={[["all", "Todos"], ["irr", "Irregulares"], ["reg", "Regulares"], ["done", "Aprendidos"]]} />
        <div className="card divide-y-2 divide-line overflow-hidden">
          {!verbs && <div className="p-6 text-center font-bold text-mute">Carregando…</div>}
          {list.map((v) => (
            <button key={v.v} type="button" onClick={() => go(`verb/${encodeURIComponent(v.v)}`)} className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-line/50">
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[15px] font-black ${doneVerbs.has(v.v) ? "bg-ok text-white" : "bg-brand-soft text-brand"}`}>
                {doneVerbs.has(v.v) ? <Check strokeWidth={3.5} /> : v.v.slice(0, 2)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[17px] font-black">{v.v} <span className="text-[14px] font-bold text-mute">· {v.pt}</span></div>
                <div className="truncate text-[14px] font-semibold text-mute">{v.s3} · {v.past} · {v.pp}{v.irr ? " · irregular" : ""}</div>
              </div>
              <ChevronRight className="text-mute" size={20} />
            </button>
          ))}
          {verbs && !list.length && <div className="p-6 text-center font-bold text-mute">Nenhum verbo encontrado.</div>}
        </div>
      </div>
    </main>
  );
}
