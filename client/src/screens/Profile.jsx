import { ChevronRight, BookMarked, Type, Boxes, LogOut, Cloud, CloudOff, Flame, Gem, Trophy, Target } from "lucide-react";
import { say, setToken } from "../lib/core.js";
import { useProgress, currentStreak } from "../lib/store.jsx";
import { TopBar, Seg } from "../components/ui.jsx";

export default function Profile({ go }) {
  const { p, update, sync } = useProgress();
  const stats = [
    [Flame, "var(--color-flame)", currentStreak(p), "dias seguidos"],
    [Gem, "var(--color-sky)", p.xp, "XP total"],
    [Trophy, "var(--color-gold)", p.done.length, "dias concluídos"],
    [BookMarked, "var(--color-ok)", Object.keys(p.words).length, "palavras salvas"],
  ];
  const links = [
    ["words/mine", BookMarked, "Minhas palavras", "Palavras salvas e da trilha"],
    ["words/adj", Type, "100 adjetivos", "Por tema, com som"],
    ["words/nou", Boxes, "100 substantivos", "Por tema, com som"],
  ];
  return (
    <main className="mx-auto max-w-xl">
      <TopBar title="Perfil" right={<span className={`flex items-center gap-1 text-[13px] font-bold ${sync === "offline" ? "text-bad" : "text-mute"}`}>{sync === "offline" ? <CloudOff size={18} /> : <Cloud size={18} />}{sync === "saving" ? "Salvando…" : sync === "offline" ? "Offline" : "Salvo"}</span>} />
      <div className="space-y-4 px-4 pt-4">
        <section className="flex items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#9b7bff] to-[#5b3df5] text-[34px] font-black text-white">H</div>
          <div><div className="text-[24px] font-black">Higor</div><div className="font-semibold text-mute">Meta: falar bem até junho</div></div>
        </section>
        <section className="grid grid-cols-2 gap-3">
          {stats.map(([Icon, color, v, label]) => (
            <div key={label} className="card flex items-center gap-3 p-3.5">
              <Icon size={28} style={{ color }} strokeWidth={2.6} fill="currentColor" fillOpacity={0.15} />
              <div><div className="text-[20px] font-black leading-tight">{v}</div><div className="text-[12px] font-bold text-mute">{label}</div></div>
            </div>
          ))}
        </section>

        <section className="card divide-y-2 divide-line overflow-hidden">
          {links.map(([to, Icon, t, s]) => (
            <button key={to} type="button" onClick={() => go(to)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left">
              <Icon size={24} className="text-brand" strokeWidth={2.4} />
              <div className="flex-1"><div className="font-extrabold">{t}</div><div className="text-[13px] font-semibold text-mute">{s}</div></div>
              <ChevronRight className="text-mute" size={20} />
            </button>
          ))}
        </section>

        <section className="card space-y-4 p-4">
          <div>
            <div className="mb-2 flex items-center gap-2 font-extrabold"><Target size={20} className="text-gold" />Meta diária de XP</div>
            <Seg value={String(p.goal)} onChange={(v) => update((s) => { s.goal = +v; return s; })} items={[["10", "Leve 10"], ["30", "Normal 30"], ["50", "Sério 50"], ["80", "Intenso 80"]]} />
          </div>
          <div>
            <div className="mb-2 font-extrabold">Velocidade da voz</div>
            <Seg value={String(p.rate)} onChange={(v) => { update((s) => { s.rate = +v; return s; }); setTimeout(() => say("This is the speed."), 50); }} items={[["0.65", "Devagar"], ["0.85", "Médio"], ["1", "Normal"]]} />
          </div>
        </section>

        <button type="button" onClick={() => { setToken(""); location.reload(); }} className="btn btn-ghost w-full text-bad"><LogOut size={20} />SAIR</button>
        <p className="pb-4 text-center text-[12px] font-semibold text-mute">InglesApp · 100 verbos · seu progresso fica salvo no seu banco de dados</p>
      </div>
    </main>
  );
}
