import { StrictMode, useCallback, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/nunito";
import "./index.css";
import { api, getToken, setToken, today, isDue, loadData } from "./lib/core.js";
import { ProgressProvider, useProgress } from "./lib/store.jsx";
import { ToastProvider, WordProvider, Tabs } from "./components/ui.jsx";
import Login from "./screens/Login.jsx";
import Home from "./screens/Home.jsx";
import Path from "./screens/Path.jsx";
import Lesson from "./screens/Lesson.jsx";
import Review from "./screens/Review.jsx";
import Verbs from "./screens/Verbs.jsx";
import Verb from "./screens/Verb.jsx";
import Profile from "./screens/Profile.jsx";
import Words from "./screens/Words.jsx";

function useHash() {
  const read = () => (location.hash.replace(/^#\/?/, "") || "home").split("/");
  const [h, setH] = useState(read);
  useEffect(() => { const f = () => setH(read()); addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  const go = useCallback((to) => { location.hash = "/" + to; window.scrollTo(0, 0); }, []);
  return [h, go];
}

function Shell() {
  const [[route, arg], go] = useHash();
  const { p } = useProgress();
  const due = Object.values(p.words).filter((c) => isDue(c, today())).length;
  const full = route === "lesson" || route === "review-session";
  let screen;
  switch (route) {
    case "path": screen = <Path go={go} />; break;
    case "lesson": screen = <Lesson idx={+arg || 0} go={go} />; break;
    case "review": case "review-session": screen = <Review go={go} session={route === "review-session"} mode={arg} />; break;
    case "verbs": screen = <Verbs go={go} />; break;
    case "verb": screen = <Verb name={decodeURIComponent(arg || "")} go={go} />; break;
    case "words": screen = <Words go={go} tab={arg} />; break;
    case "profile": screen = <Profile go={go} />; break;
    default: screen = <Home go={go} due={due} />;
  }
  const tab = ["verb"].includes(route) ? "verbs" : route === "words" ? "profile" : route;
  return (
    <div className={full ? "" : "pb-24"}>
      {screen}
      {!full && <Tabs route={tab} go={go} due={due} />}
    </div>
  );
}

function App() {
  const [state, setState] = useState("checking"); // checking | login | in
  const logout = useCallback(() => { setToken(""); setState("login"); }, []);
  useEffect(() => {
    api("/api/config").then(({ needsPassword }) => {
      if (!needsPassword) { api("/api/login", { method: "POST", body: "{}" }).then(({ token }) => { setToken(token); setState("in"); }); }
      else setState(getToken() ? "in" : "login");
    }).catch(() => setState(getToken() ? "in" : "login"));
    // warm up data
    loadData("lessons").catch(() => {}); loadData("verbs").catch(() => {});
    if (window.speechSynthesis) window.speechSynthesis.getVoices();
  }, []);
  if (state === "checking") return <div className="flex h-full items-center justify-center text-mute font-bold">Carregando…</div>;
  if (state === "login") return <Login onDone={() => setState("in")} />;
  return (
    <ToastProvider>
      <ProgressProvider onAuthError={logout}>
        <WordProvider>
          <Shell />
        </WordProvider>
      </ProgressProvider>
    </ToastProvider>
  );
}

createRoot(document.getElementById("root")).render(<StrictMode><App /></StrictMode>);
