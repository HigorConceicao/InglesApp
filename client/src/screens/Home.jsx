import { useEffect, useState } from "react";
import { ChevronRight, Repeat, BookMarked, Trophy } from "lucide-react";
import { loadData } from "../lib/core.js";
import { useProgress, currentStreak, todayXp, nextDay } from "../lib/store.jsx";
import { Ring, Bar, Pill, Flame, Gem, Speak } from "../components/ui.jsx";

const greet = () => { const h = new Date().getHours(); return h < 5 ? "Boa madrugada" : h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"; };

export default function Home({ go, due }) {
  const { p, sync } = useProgress();
  const [plan, setPlan] = useState(null);
  useEffect(() => { loadData("lessons").then(setPlan).catch(() => {}); }, []);
  const i = nextDay(p, plan?.length || 100);
  const d = plan?.[i];
  const streak = currentStreak(p);
  const xpToday = todayXp(p);
  const deck = Object.keys(p.words).length;
  const week = [...Array(7)].map((_, k) => {
    const x = new Date(); x.setDate(x.getDate() - (6 - k));
    const key = x.toLocaleDateString("sv");
    return { key, label: x.toLocaleDateString("pt-BR", { weekday: "narrow" }), xp: p.history?.[key] || 0 };
  });

  return (
    <main className="safe-t mx-auto max-w-xl px-4">
      <div className="flex items-center justify-between pt-4 pb-2">
        <div>
          <div className="text-[14px] font-bold text-mute">{greet()}, Higor</div>
          <div className="text-[24px] font-black leading-tight">Vamos praticar?</div>
        </div>
        <div className="flex items-center gap-4">
          <Pill icon={Flame} value={streak} color="var(--color-flame)" label="Dias seguidos" />
          <Pill icon={Gem} value={p.xp} color="var(--color-sky)" label="XP total" />
        </div>
      </div>
      {sync === "offline" && <p className="mb-2 rounded-xl bg-bad/10 px-3 py-2 text-[13px] font-bold text-bad">Sem conexão com o servidor. O progresso fica salvo neste aparelho.</p>}

      {/* today's lesson */}
      <section className="relative mt-3 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#9b7bff] to-[#5b3df5] p-5 text-white shadow-[0_6px_0_#4428c9]">
        <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full bg-white/10" />
        <div className="absolute -bottom-14 right-10 h-32 w-32 rounded-full bg-white/10" />
        <div className="relative">
          <div className="text-[13px] font-extrabold uppercase tracking-wider text-white/75">Dia {i + 1} de {plan?.length || 100}</div>
          <div className="mt-1 flex items-center gap-2">
            <h2 className="text-[40px] font-black leading-none">{d?.v || "…"}</h2>
            {d && <Speak text={d.v} size={22} className="!text-white hover:!bg-white/15" />}
          </div>
          <div className="mt-1 text-[18px] font-bold text-white/85">{d?.pt}</div>
          {d && <div className="mt-3 text-[14px] font-semibold text-white/80">{d.forms[0]} · {d.forms[2]} · will {d.v}</div>}
          <button type="button" onClick={() => go(`lesson/${i}`)} className="btn mt-5 w-full bg-white text-brand-dark shadow-[0_4px_0_rgba(0,0,0,.18)] [--shade:rgba(0,0,0,.18)]">
            {p.done.length ? "CONTINUAR" : "COMEÇAR"}
          </button>
        </div>
      </section>

      {/* goal + week */}
      <section className="card mt-4 flex items-center gap-4 p-4">
        <Ring value={xpToday} max={p.goal} size={76} stroke={9} color="var(--color-gold)">
          <span className="text-[15px] font-black">{Math.min(xpToday, p.goal)}</span>
        </Ring>
        <div className="flex-1">
          <div className="font-extrabold">Meta diária</div>
          <div className="text-[14px] font-semibold text-mute">{xpToday >= p.goal ? "Meta batida! 🎉" : `${p.goal - xpToday} XP para bater a meta`}</div>
          <div className="mt-2 flex justify-between">
            {week.map((w) => (
              <div key={w.key} className="flex flex-col items-center gap-1">
                <div className={`h-6 w-6 rounded-full ${w.xp >= p.goal ? "bg-flame" : w.xp > 0 ? "bg-flame/40" : "bg-line"}`} />
                <span className="text-[11px] font-bold uppercase text-mute">{w.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* review */}
      <button type="button" onClick={() => go(due ? "review-session" : "review")} className="card mt-4 flex w-full items-center gap-4 p-4 text-left">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky/15 text-sky"><Repeat size={28} strokeWidth={2.6} /></div>
        <div className="flex-1">
          <div className="font-extrabold">Revisão</div>
          <div className="text-[14px] font-semibold text-mute">{due ? `${due} palavra${due > 1 ? "s" : ""} para revisar hoje` : deck ? "Tudo revisado por hoje" : "Conclua um dia para criar seu baralho"}</div>
        </div>
        <ChevronRight className="text-mute" />
      </button>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="card p-4">
          <Trophy className="text-gold" size={26} strokeWidth={2.6} />
          <div className="mt-2 text-[24px] font-black">{p.done.length}<span className="text-[15px] text-mute">/100</span></div>
          <div className="text-[13px] font-bold text-mute">dias concluídos</div>
          <div className="mt-2"><Bar value={p.done.length} max={100} color="bg-gold" /></div>
        </div>
        <button type="button" onClick={() => go("words/mine")} className="card p-4 text-left">
          <BookMarked className="text-ok" size={26} strokeWidth={2.6} />
          <div className="mt-2 text-[24px] font-black">{deck}</div>
          <div className="text-[13px] font-bold text-mute">minhas palavras</div>
          <div className="mt-2 text-[13px] font-bold text-ok">Ver lista →</div>
        </button>
      </div>
      <p className="mt-4 text-center text-[13px] font-semibold text-mute">Recorde de sequência: {p.streak.best || 0} dia{p.streak.best === 1 ? "" : "s"}</p>
    </main>
  );
}
