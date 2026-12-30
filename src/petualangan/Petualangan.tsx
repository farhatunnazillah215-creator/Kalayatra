import { ReactNode, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import raw from "../content/level1.json";
import Ikon, { NamaIkon } from "../components/Ikon";
import { buatPeta, Dir, Peta } from "../game/peta";
import { useAuth } from "../lib/auth";
import { supabase } from "../lib/supabase";
import { load, save } from "../storage/progres";
import { activeMission, Adventure, advance, collect, emptyProgress, isOpen, levelOf, Progress, targets, xpOf } from "../systems/misi";
import Tantangan from "./Tantangan";

const data = raw as Adventure;
type Panel = null | { type: "npc"; id: string } | { type: "note"; title: string; text: string } | { type: "arsip"; open?: string } | { type: "reward"; mission: string } | { type: "info" };
const pref = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };

export default function Petualangan() {
  const { session, loading } = useAuth();
  const [started, setStarted] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const [near, setNear] = useState<string | null>(null);
  const [low, setLow] = useState(() => pref("kalayatra-grafis") === "rendah");
  const [saveError, setSaveError] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const peta = useRef<Peta>();
  const useRefFn = useRef(() => {});
  const look = useRef({ shirt: "#a94436", skin: "#e8b98f" });
  const uid = session?.user.id;
  useEffect(() => {
    if (!supabase || !uid) return;
    const shirts: Record<string, string> = { explorer: "#a8955a", historian: "#85588f", investigator: "#8a6a48", diplomat: "#33588a", strategist: "#a94436" };
    supabase.from("characters").select("profession_id, avatar").eq("user_id", uid).maybeSingle().then(({ data: c }) => {
      if (c) look.current = { shirt: shirts[c.profession_id] ?? look.current.shirt, skin: c.avatar?.skin ?? look.current.skin };
    });
  }, [uid]);
  // progres dipisah per akun, penting untuk Chromebook yang dipakai bergantian
  const key = `${data.id}:${session?.user.id ?? "tamu"}`;

  useEffect(() => {
    if (loading) return;
    let live = true;
    setProgress(null);
    load(key).then(p => { if (live) setProgress(p); });
    return () => { live = false; };
  }, [key, loading]);

  const commit = (p: Progress) => {
    const next = { ...p, pos: peta.current?.position() ?? p.pos };
    setProgress(next);
    save(key, next).then(() => setSaveError(false), () => setSaveError(true));
  };

  const ready = started && !!progress;
  useEffect(() => {
    if (!ready || !box.current) return;
    peta.current = buatPeta(box.current, { data, start: progress!.pos ?? data.world.start, low, ...look.current, onNear: setNear, onUse: () => useRefFn.current() });
    const keep = () => { if (document.hidden && peta.current) save(key, { ...latest.current!, pos: peta.current.position() }).catch(() => {}); };
    document.addEventListener("visibilitychange", keep);
    return () => { document.removeEventListener("visibilitychange", keep); peta.current?.destroy(); peta.current = undefined; setNear(null); };
  }, [ready, low, key]);

  const latest = useRef(progress);
  latest.current = progress;
  const mission = progress ? activeMission(data, progress) : undefined;
  const step = mission?.steps[progress!.step];
  const hidden = data.items.filter(i => !(step?.type === "collect" && step.items.includes(i.id) && !progress!.found.includes(i.id))).map(i => i.id);

  useEffect(() => { if (progress) peta.current?.setTargets(targets(data, progress), hidden); });
  useEffect(() => { peta.current?.setPaused(!!panel); });

  useRefFn.current = () => {
    if (!near || !progress || panel) return;
    const item = data.items.find(i => i.id === near);
    if (!item) return setPanel({ type: "npc", id: near });
    const next = collect(data, progress, item.id);
    if (next === progress) return;
    commit(next);
    const finished = next.done.length > progress.done.length;
    setPanel(finished ? { type: "reward", mission: mission!.id } : { type: "note", title: item.name, text: item.text });
  };
  const finishStep = () => {
    const next = advance(data, progress!);
    commit(next);
    setPanel(next.done.length > progress!.done.length ? { type: "reward", mission: mission!.id } : null);
  };
  const reset = () => {
    if (!window.confirm("Hapus progres Level 1 di perangkat ini dan mulai dari awal?")) return;
    setProgress({ ...emptyProgress });
    save(key, emptyProgress).catch(() => setSaveError(true));
  };

  if (!progress) return <p className="p-6">Memuat progres…</p>;
  const xp = xpOf(data, progress);
  const unlocked = data.archives.filter(a => isOpen(data, progress, a));
  const badge = data.missions.find(m => m.achievement && progress.done.includes(m.id))?.achievement;

  if (!started) return (
    <main className="mx-auto max-w-2xl p-6">
      <Link className="underline" to={session ? "/beranda" : "/"}><Ikon nama="kiri" /> Kembali</Link>
      <p className="mt-8 text-brass">Level 1 · Kelas {data.grade}</p>
      <h1 className="text-5xl text-brass">{data.title}</h1>
      <p className="mt-4 text-xl">{data.note}</p>
      <p className="mt-3">Berjalan dengan tombol panah atau WASD, atau klik tujuan di peta. Tekan E atau Spasi untuk berinteraksi.</p>
      <label className="mt-4 flex items-center gap-2"><input type="checkbox" checked={low} onChange={e => { setLow(e.target.checked); try { localStorage.setItem("kalayatra-grafis", e.target.checked ? "rendah" : "biasa"); } catch { /* abaikan */ } }} /> Grafis rendah</label>
      <div className="mt-5 flex flex-wrap gap-3">
        <button className="btn text-xl" onClick={() => setStarted(true)}>{progress.done.length || progress.step || progress.found.length ? "Lanjutkan petualangan" : "Mulai petualangan"}</button>
        {(progress.done.length > 0 || progress.step > 0) && <button className="underline" onClick={reset}>Mulai dari awal</button>}
      </div>
    </main>
  );

  const thing = near ? data.npcs.find(n => n.id === near) ?? data.items.find(i => i.id === near) : undefined;
  const pad = (dir: Dir, icon: NamaIkon, label: string) => (
    <button aria-label={label} className="flex h-11 w-11 touch-none select-none items-center justify-center rounded-full bg-chart/85 text-sea"
      onPointerDown={() => peta.current?.press(dir, true)} onPointerUp={() => peta.current?.press(dir, false)}
      onPointerLeave={() => peta.current?.press(dir, false)} onPointerCancel={() => peta.current?.press(dir, false)}><Ikon nama={icon} /></button>
  );
  return (
    <main className="mx-auto max-w-5xl p-3">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <button className="underline" onClick={() => { commit(progress); setStarted(false); }}><Ikon nama="kiri" /> Menu</button>
        <span className="font-title text-xl text-brass">{data.title}</span>
        <span className="ml-auto">Level {levelOf(xp)} · {xp} XP</span>
        <button className="rounded border border-brass px-3 py-1" onClick={() => setPanel({ type: "arsip" })}><Ikon nama="naskah" /> Arsip {unlocked.length}/{data.archives.length}</button>
      </header>
      <p className="mt-2 rounded border-l-4 border-brass bg-chart/10 px-3 py-2" aria-live="polite">
        {mission ? <><strong>{mission.title}:</strong> {step!.goal}{step!.type === "collect" && ` (${step!.items.filter(i => progress.found.includes(i)).length}/${step!.items.length})`}</> : <><Ikon nama="piala" /> Level 1 selesai. {badge && `Achievement: ${badge}.`}</>}
      </p>
      {saveError && <p role="alert" className="text-brass">Progres belum bisa disimpan di perangkat ini.</p>}
      <div className="relative mt-2">
        <div ref={box} className="aspect-video w-full overflow-hidden rounded" />
        <div className="absolute bottom-2 left-2 grid grid-cols-3 gap-1 opacity-90">
          <span />{pad("up", "atas", "Atas")}<span />{pad("left", "kiri", "Kiri")}{pad("down", "bawah", "Bawah")}{pad("right", "kanan", "Kanan")}
        </div>
        {thing && !panel && <button className="btn absolute bottom-3 right-3" onClick={() => useRefFn.current()}>{data.npcs.some(n => n.id === near) ? "Bicara" : "Ambil"}: {thing.name}</button>}
      </div>
      {panel && <Kotak onClose={() => setPanel(null)}>{renderPanel()}</Kotak>}
    </main>
  );

  function renderPanel() {
    if (!panel || !progress) return null;
    if (panel.type === "note") return <><h2 className="text-2xl">{panel.title}</h2><p className="mt-2 text-lg">{panel.text}</p></>;
    if (panel.type === "npc") {
      const n = data.npcs.find(x => x.id === panel.id)!;
      const mine = step && step.type !== "collect" && step.at === n.id;
      return <><h2 className="text-2xl">{n.name}</h2><p className="text-sm opacity-70">Tokoh rekaan untuk pembelajaran</p>
        {mine ? <Tantangan key={`${mission!.id}-${progress.step}`} step={step} onDone={finishStep} /> : <p className="mt-2 text-lg">{n.idle}</p>}</>;
    }
    if (panel.type === "reward") {
      const m = data.missions.find(x => x.id === panel.mission)!;
      const opened = data.archives.filter(a => a.requires.includes(m.id) && isOpen(data, progress, a));
      return <div className="text-center">
        <p className="text-6xl text-seal"><Ikon nama={m.achievement ? "piala" : "lencana"} /></p>
        <h2 className="mt-2 text-3xl">Misi selesai</h2><p className="text-lg">{m.title} · +{m.xp} XP</p>
        {m.achievement && <p className="mt-2 text-xl font-semibold">Achievement: {m.achievement}</p>}
        {opened.map(a => <button key={a.id} className="btn mt-3" onClick={() => setPanel({ type: "arsip", open: a.id })}>Buka {a.title}</button>)}
      </div>;
    }
    if (panel.type === "arsip") {
      const a = unlocked.find(x => x.id === panel.open);
      if (!a) return <><h2 className="text-2xl">Arsip sejarah</h2>
        {data.archives.map(x => { const open = isOpen(data, progress, x); return <button key={x.id} disabled={!open} className="mt-2 flex w-full items-center gap-2 rounded border-2 border-sea/30 p-3 text-left disabled:opacity-50" onClick={() => setPanel({ type: "arsip", open: x.id })}><Ikon nama={open ? "naskah" : "gembok"} /> {x.title}</button>; })}</>;
      return <article>
        <button className="underline" onClick={() => setPanel({ type: "arsip" })}><Ikon nama="kiri" /> Semua arsip</button>
        <h2 className="mt-2 text-2xl">{a.title}</h2>
        {a.text.map(t => <p key={t} className="mt-2 text-lg leading-relaxed">{t}</p>)}
        <h3 className="mt-4 font-semibold">Tokoh</h3><ul className="list-disc pl-5">{a.figures.map(f => <li key={f}>{f}</li>)}</ul>
        <h3 className="mt-4 font-semibold">Kronologi (1945)</h3><ul className="border-l-4 border-seal pl-3">{a.timeline.map(([t, e]) => <li key={t} className="mt-1"><strong>{t}</strong><br />{e}</li>)}</ul>
        <h3 className="mt-4 font-semibold">Sumber</h3>{data.sources.map(([t, u]) => <a key={u} className="underline" href={u} target="_blank" rel="noreferrer">{t}</a>)}
      </article>;
    }
    return null;
  }
}

function Kotak({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-10 flex items-end justify-center bg-black/50 p-3 sm:items-center">
      <div role="dialog" aria-modal="true" className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-lg border-4 border-brass bg-chart p-5 text-sea">
        {children}
        <button className="mt-4 block underline" onClick={onClose}>Tutup</button>
      </div>
    </div>
  );
}
