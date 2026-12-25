import { useState } from "react";
import { api, setToken } from "../lib/core.js";

export default function Login({ onDone }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      const { token } = await api("/api/login", { method: "POST", body: JSON.stringify({ password: pw }) });
      setToken(token); onDone();
    } catch (e) { setErr(e.message); }
    setBusy(false);
  }
  return (
    <div className="flex min-h-full flex-col items-center justify-center px-6 py-10">
      <img src="/icon.svg" alt="" className="mb-6 h-24 w-24 drop-shadow-lg" />
      <h1 className="text-[30px] font-black">InglesApp</h1>
      <p className="mt-1 text-center text-[17px] font-semibold text-mute">100 verbos, um por dia.</p>
      <form onSubmit={submit} className="mt-8 w-full max-w-sm space-y-3">
        <label className="block">
          <span className="sr-only">Senha</span>
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Senha" autoComplete="current-password"
            className="w-full rounded-2xl border-2 border-line bg-card px-4 py-3.5 text-[17px] font-bold outline-none focus:border-brand" />
        </label>
        {err && <p className="text-center font-bold text-bad">{err}</p>}
        <button className="btn btn-primary w-full text-[16px]" disabled={!pw || busy}>{busy ? "Entrando…" : "ENTRAR"}</button>
      </form>
    </div>
  );
}
