import { useEffect, useRef, useState } from "react";
import { Check, Star, Lock } from "lucide-react";
import { loadData } from "../lib/core.js";
import { useProgress, nextDay, currentStreak } from "../lib/store.jsx";
import { Pill, Flame, Gem } from "../components/ui.jsx";

const UNITS = ["Dia a dia", "Comunicação", "Verbos essenciais I", "Verbos essenciais II", "Ações e pessoas", "Movimento e mudanças", "Vida e tempo", "Conquistas", "Trabalho e serviço", "Escolhas e rotina"];
const COLORS = ["#7c5cff", "#16c47f", "#2fb4ff", "#ff9628", "#ff5a6e", "#b44dff", "#00b8a9", "#ffb020", "#4c6fff", "#e2559d"];
const OFFS = [0, 44, 70, 44, 0, -44, -70, -44, 0, 44];

export default function Path({ go }) {
  const { p } = useProgress();
  const [plan, setPlan] = useState(null);
  const cur = useRef(null);
  useEffect(() => { loadData("lessons").then(setPlan).catch(() => {}); }, []);
  const next = nextDay(p, plan?.length || 100);
  useEffect(() => { if (plan) cur.current?.scrollIntoView({ block: "center" }); }, [plan]);
  if (!plan) return <div className="p-10 text-center font-bold text-mute">Carregando…</div>;
  const units = [...Array(Math.ceil(plan.length / 10))].map((_, u) => plan.slice(u * 10, u * 10 + 10));

  return (
    <main className="mx-auto max-w-xl">
      <header className="safe-t sticky top-0 z-20 border-b-2 border-line bg-bg/90 backdrop-blur">
        <div className="flex h-14 items-center justify-between px-4">
          <div className="text-[18px] font-black">Trilha de 100 dias</div>
          <div className="flex gap-4"><Pill icon={Flame} value={currentStreak(p)} color="var(--color-flame)" label="Dias seguidos" /><Pill icon={Gem} value={p.xp} color="var(--color-sky)" label="XP" /></div>
        </div>
      </header>
      {units.map((days, u) => {
        const color = COLORS[u % COLORS.length];
        const doneU = days.filter((_, k) => p.done.includes(u * 10 + k)).length;
        return (
          <section key={u} className="px-4 pt-5">
            <div className="rounded-[22px] p-4 text-white" style={{ background: color, boxShadow: `0 5px 0 color-mix(in srgb, ${color} 70%, black)` }}>
              <div className="text-[13px] font-extrabold uppercase tracking-wider opacity-80">Unidade {u + 1} · Dias {u * 10 + 1}–{u * 10 + days.length}</div>
              <div className="text-[21px] font-black">{UNITS[u] || `Unidade ${u + 1}`}</div>
              <div className="mt-1 text-[14px] font-bold opacity-90">{days.map((d) => d.v).join(" · ")}</div>
              <div className="mt-2 text-[13px] font-extrabold opacity-90">{doneU}/{days.length} concluídos</div>
            </div>
            <div className="flex flex-col items-center pt-12 pb-6">
              {days.map((d, k) => {
                const i = u * 10 + k;
                const done = p.done.includes(i);
                const isCur = i === next && !done;
                const future = !done && !isCur;
                return (
                  <div key={i} ref={isCur ? cur : null} className="relative flex flex-col items-center py-2" style={{ transform: `translateX(${OFFS[k]}px)` }}>
                    {isCur && <div className="bob absolute -top-9 left-1/2 rounded-xl border-2 border-line bg-card px-3 py-1.5 text-[13px] font-black text-brand shadow-sm">COMEÇAR</div>}
                    <button type="button" onClick={() => go(`lesson/${i}`)} aria-label={`Dia ${i + 1}: ${d.v}${done ? ", concluído" : ""}`}
                      className={`flex h-[72px] w-[72px] items-center justify-center rounded-full text-white transition active:translate-y-1 ${isCur ? "pulse" : ""}`}
                      style={{
                        background: future ? "var(--line)" : done ? "var(--color-gold)" : color,
                        boxShadow: `0 6px 0 ${future ? "color-mix(in srgb, var(--line) 70%, black)" : done ? "#d9a000" : `color-mix(in srgb, ${color} 70%, black)`}`,
                        color: future ? "var(--mute)" : "#fff",
                      }}>
                      {done ? <Check size={34} strokeWidth={3.5} /> : future ? <Lock size={26} strokeWidth={2.8} /> : <Star size={32} strokeWidth={2.8} fill="currentColor" />}
                    </button>
                    <div className={`mt-2.5 text-[14px] font-extrabold ${future ? "text-mute" : ""}`}>{d.v}</div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
      <p className="px-6 pb-6 text-center text-[13px] font-semibold text-mute">Os dias com cadeado também abrem: você pode estudar qualquer verbo quando quiser.</p>
    </main>
  );
}
