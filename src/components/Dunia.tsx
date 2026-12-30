import { useCallback, useEffect, useState } from "react";
import Avatar from "./Avatar";
type Pos = { x: number; y: number };
type Props = { place: string; who: string; job: string; look?: string; skin?: string; onTalk: () => void; onExit: () => void };
const CLUES = [{ x: 25, y: 82, icon: "📜" }, { x: 52, y: 62, icon: "🏺" }, { x: 70, y: 86, icon: "🗝️" }];
const NPC = { x: 86, y: 70 };
const near = (a: Pos, b: Pos) => Math.hypot(a.x - b.x, a.y - b.y) < 11;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function scene(place: string) {
  if (/Rumah|Ruang|Istana|Pegangsaan|Senayan/.test(place)) return { sky: "#7a5a43", ground: "#a8805a", decor: ["🖼️", "🕰️", "🪟", "📚", "🪔"] };
  if (/Palembang|Pasai|Rengasdengklok/.test(place)) return { sky: "#8fd0e8", ground: "#d9c28c", decor: ["🌴", "⛵", "☁️", "🛖", "🌴"] };
  if (/Jakarta/.test(place)) return { sky: "#f3c98b", ground: "#8c8276", decor: ["🏠", "🏢", "☁️", "🚲", "🏠"] };
  return { sky: "#a9d8ee", ground: "#6f9b52", decor: ["🌳", "⛰️", "☁️", "🛕", "🌳"] };
}

export default function Dunia({ place, who, job, look, skin, onTalk, onExit }: Props) {
  const [pos, setPos] = useState<Pos>({ x: 8, y: 78 });
  const [secs, setSecs] = useState(0);
  const [walking, setWalking] = useState(false);
  const [got, setGot] = useState<number[]>([]);
  const s = scene(place);
  const all = got.length === CLUES.length;

  const go = useCallback((x: number, y: number) => {
    const t = { x: clamp(x, 6, 94), y: clamp(y, 58, 92) };
    setPos(p => { setSecs(Math.hypot(t.x - p.x, t.y - p.y) / 35); return t; });
    setWalking(true);
  }, []);
  // setelah sampai: ambil petunjuk di dekatnya
  useEffect(() => {
    const id = setTimeout(() => {
      setWalking(false);
      setGot(g => [...g, ...CLUES.map((c, i) => i).filter(i => !g.includes(i) && near(pos, CLUES[i]))]);
    }, secs * 1000 + 50);
    return () => clearTimeout(id);
  }, [pos, secs]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const d: Record<string, [number, number]> = { ArrowLeft: [-7, 0], ArrowRight: [7, 0], ArrowUp: [0, -7], ArrowDown: [0, 7] };
      if (d[e.key]) { e.preventDefault(); go(pos.x + d[e.key][0], pos.y + d[e.key][1]); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [pos, go]);

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-sea">
      <div className="flex items-center justify-between gap-2 p-3">
        <button className="underline" onClick={onExit}>← Peta</button>
        <strong className="font-title text-2xl text-brass">{place}</strong>
        <span>Petunjuk {got.length}/{CLUES.length}</span>
      </div>
      <div className="relative flex-1 cursor-pointer select-none overflow-hidden" style={{ background: `linear-gradient(${s.sky} 55%, ${s.ground} 55%)` }}
        onClick={e => { const r = e.currentTarget.getBoundingClientRect(); go((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100); }}>
        <style>{`@keyframes jalan{50%{transform:translateY(-6px) rotate(3deg)}}`}</style>
        {s.decor.map((d, i) => <span key={i} className="absolute -translate-x-1/2 text-6xl md:text-8xl" style={{ left: `${10 + i * 20}%`, top: `${i % 2 ? 18 : 36}%` }}>{d}</span>)}
        {CLUES.map((c, i) => !got.includes(i) && <span key={i} className="absolute -translate-x-1/2 -translate-y-1/2 animate-bounce text-4xl md:text-5xl" style={{ left: `${c.x}%`, top: `${c.y}%` }}>{c.icon}</span>)}
        <div className="absolute -translate-x-1/2 -translate-y-full text-center text-sea" style={{ left: `${NPC.x}%`, top: `${NPC.y}%` }}>
          <span className="rounded bg-chart px-2 py-1 font-semibold">{all ? "💬 " : "❔ "}{who}</span>
          <Avatar job="diplomat" size={80} />
        </div>
        <div className="absolute z-10 -translate-x-1/2 -translate-y-full" style={{ left: `${pos.x}%`, top: `${pos.y}%`, transition: `left ${secs}s linear, top ${secs}s linear` }}>
          <div style={{ animation: walking ? "jalan .35s infinite" : "none" }}><Avatar job={job} look={look} skin={skin} size={80} /></div>
        </div>
      </div>
      <div className="min-h-[5rem] p-3 text-center">
        {near(pos, NPC) && all && !walking ? <button className="btn text-xl" onClick={onTalk}>💬 Bicara dengan {who}</button>
          : <p>{all ? `Semua petunjuk terkumpul. Temui ${who}!` : "Ketuk layar atau pakai tombol panah untuk berjalan. Kumpulkan 3 petunjuk dulu."}</p>}
      </div>
    </div>
  );
}
