import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import Misi from "./Misi";
import Ikon from "../components/Ikon";

type Ev = { id: string; title: string; class: string; status: string; ends_at: string | null; remaining: number | null; duration: number; news: string[] };
type Data = { now: string; classes: { id: string; name: string }[]; events: Ev[] };
const LABEL: Record<string, string> = { draft: "Belum dimulai", running: "Berlangsung", paused: "Dijeda", ended: "Selesai" };

export default function Acara({ teacher }: { teacher?: boolean }) {
  const [data, setData] = useState<Data | null>(null);
  const [offset, setOffset] = useState(0); // selisih jam server dan perangkat
  const [, tick] = useState(0);
  const [msg, setMsg] = useState("");
  const [cls, setCls] = useState("");
  const [title, setTitle] = useState("Jalan Menuju Kemerdekaan");
  const [minutes, setMinutes] = useState(45);
  const [news, setNews] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    const res = await supabase!.rpc("event_overview");
    if (res.error) return setMsg(res.error.message);
    const d = res.data as Data;
    setData(d); setOffset(Date.parse(d.now) - Date.now());
  }, []);
  useEffect(() => {
    load();
    const a = setInterval(load, 3000), b = setInterval(() => tick(n => n + 1), 1000);
    return () => { clearInterval(a); clearInterval(b); };
  }, [load]);

  async function run(fn: string, args: Record<string, unknown>) {
    setMsg("");
    const { error } = await supabase!.rpc(fn, args);
    if (error) setMsg(error.message);
    await load();
    return !error;
  }
  function clock(e: Ev) {
    const s = e.status === "running" ? Math.max(0, Math.ceil((Date.parse(e.ends_at!) - Date.now() - offset) / 1000))
      : e.status === "paused" ? e.remaining! : e.status === "draft" ? e.duration : 0;
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }
  const classId = cls || data?.classes[0]?.id || "";
  const btn = (e: Ev, action: string, label: string) => (
    <button className="btn" onClick={() => { if ((action !== "end" && action !== "delete") || window.confirm(`${label} event ini?`)) run("control_event", { p_event: e.id, p_action: action }); }}>{label}</button>
  );

  return (
    <section className="mt-8">
      <h2 className="text-2xl">{teacher ? "Ruang Game Master" : "Event"}</h2>
      {msg && <p role="alert" className="mt-2 rounded border border-seal p-3">{msg}</p>}
      {teacher && data && data.classes.length > 0 && (
        <div className="mt-3 space-y-2">
          <label className="block">Kelas<select className="field" value={classId} onChange={e => setCls(e.target.value)}>{data.classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label className="block">Judul event<input className="field" value={title} onChange={e => setTitle(e.target.value)} /></label>
          <label className="block">Durasi (menit)<input className="field" type="number" min={1} max={180} value={minutes} onChange={e => setMinutes(+e.target.value)} /></label>
          <button className="btn" onClick={() => run("create_event", { p_class: classId, p_title: title, p_minutes: minutes })}>Buat event</button>
        </div>
      )}
      {data?.events.length === 0 && <p className="mt-2">Belum ada event.</p>}
      {data?.events.map(e => (
        <article key={e.id} className="mt-4 rounded border border-brass p-4">
          <h3 className="font-title text-2xl">{e.title}</h3>
          <p>Kelas {e.class}: {LABEL[e.status]}</p>
          <p className="my-2 text-5xl tabular-nums text-brass">{clock(e)}</p>
          {e.news.map((n, i) => <p key={i} className="mt-2 whitespace-pre-line rounded bg-chart p-3 text-sea"><Ikon nama="pengumuman" /> {n}</p>)}
          {e.status !== "draft" && <Misi eventId={e.id} status={e.status} teacher={teacher} />}
          {teacher && (
            <>
              <div className="mt-3 flex flex-wrap gap-2">
                {e.status === "draft" && <>{btn(e, "start", "Mulai")}{btn(e, "delete", "Hapus")}</>}
                {e.status === "running" && btn(e, "pause", "Jeda")}
                {e.status === "paused" && btn(e, "resume", "Lanjutkan")}
                {(e.status === "running" || e.status === "paused") && btn(e, "end", "Akhiri")}
              </div>
              {e.status !== "ended" && (
                <div className="mt-3">
                  <textarea className="field" rows={2} maxLength={500} placeholder="Perhatian, para penjelajah waktu!" value={news[e.id] ?? ""} onChange={ev => setNews({ ...news, [e.id]: ev.target.value })} />
                  <button className="btn" disabled={!news[e.id]?.trim()} onClick={async () => { if (await run("announce", { p_event: e.id, p_body: news[e.id] })) setNews({ ...news, [e.id]: "" }); }}>Kirim pengumuman</button>
                </div>
              )}
            </>
          )}
        </article>
      ))}
    </section>
  );
}
