import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
type M = { id: string; title: string; text: string; options: string[] | null; answer: string | null; score: number | null };
type Data = { story: string; missions: M[]; progress: { name: string; done: number; correct: number; essay: string | null }[] | null };

export default function Misi({ eventId, status, teacher }: { eventId: string; status: string; teacher?: boolean }) {
  const [data, setData] = useState<Data | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const load = useCallback(async () => {
    const r = await supabase!.rpc("get_missions", { p_event: eventId });
    if (r.error) setMsg(r.error.message); else setData(r.data as Data);
  }, [eventId]);
  useEffect(() => {
    load();
    if (!teacher) return;
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [load, status, teacher]);
  async function send(id: string, answer: string) {
    setMsg("");
    const r = await supabase!.rpc("submit_answer", { p_event: eventId, p_mission: id, p_answer: answer });
    if (r.error) setMsg(r.error.message);
    await load();
  }
  if (!data) return <p className="mt-3">{msg || "Membuka misi…"}</p>;
  if (teacher) return (
    <div className="mt-3">
      <strong>Kemajuan siswa</strong>
      {data.progress?.map((p, i) => <p key={i}>{p.name}: {p.done}/{data.missions.length} dijawab, {p.correct} benar{p.essay && <span className="block pl-3 text-sm">Analisis: {p.essay}</span>}</p>)}
    </div>
  );
  return (
    <div className="mt-4">
      <p className="rounded bg-chart p-3 text-sea">📜 {data.story}</p>
      {msg && <p role="alert" className="mt-2 rounded border border-seal p-3">{msg}</p>}
      {data.missions.map((m, i) => (
        <div key={m.id} className="mt-3 rounded border border-chart/30 p-3">
          <strong>Misi {i + 1}: {m.title}</strong>
          <p>{m.text}</p>
          {m.answer ? <p className="mt-1 text-brass">Jawabanmu: {m.answer} {m.score === 100 ? "✅" : m.score === 0 ? "❌" : "(tersimpan)"}</p>
            : status !== "running" ? <p>Misi terkunci.</p>
            : m.options ? m.options.map(o => <button key={o} className="mt-2 block w-full rounded border border-brass p-2 text-left" onClick={() => send(m.id, o)}>{o}</button>)
            : <>
                <textarea className="field mt-2" rows={4} maxLength={2000} value={draft[m.id] ?? ""} onChange={e => setDraft({ ...draft, [m.id]: e.target.value })} />
                <button className="btn" disabled={!draft[m.id]?.trim()} onClick={() => send(m.id, draft[m.id])}>Kirim analisis</button>
              </>}
        </div>
      ))}
    </div>
  );
}
