import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import Avatar from "../components/Avatar";
import Dunia from "../components/Dunia";
import Ikon from "../components/Ikon";
import { tokohUrl } from "../components/tokoh";
import { bunyi } from "../lib/suara";
// wajah asli tokoh kerajaan tidak diketahui; ditampilkan setelah misi agar tidak membocorkan jawaban
const HADIAH: Record<string, string> = { "Muara Kaman": "Raja Mulawarman", "Palembang": "Dapunta Hyang", "Samudera Pasai": "Sultan Malik al-Saleh" };
type M = { id: string; title: string; text: string; options: string[] | null; place: string; who: string; solved: boolean; score: number | null; reward: string | null };
type Data = { me: { job: string; avatar: { look?: string; skin?: string } } | null; missions: M[]; progress: { name: string; done: number; points: number; essay: string | null }[] | null };

export default function Misi({ eventId, status, teacher }: { eventId: string; status: string; teacher?: boolean }) {
  const [data, setData] = useState<Data | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [met, setMet] = useState(false);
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
  if (!data) return <p className="mt-3">{msg || "Membuka peta…"}</p>;
  if (teacher) return (
    <div className="mt-3"><strong>Kemajuan siswa</strong>
      {data.progress?.map((p, i) => <p key={i}>{p.name}: {p.done}/{data.missions.length} lokasi, {p.points} poin{p.essay && <span className="block pl-3 text-sm">Analisis: {p.essay}</span>}</p>)}
    </div>
  );
  const list = data.missions;
  const current = list.findIndex(m => !m.solved);
  const m = list.find(x => x.id === open);
  async function send(answer: string) {
    const r = await supabase!.rpc("submit_answer", { p_event: eventId, p_mission: m!.id, p_answer: answer });
    setMsg(r.error ? r.error.message : r.data ? "" : "Belum tepat. Amati lagi, lalu coba sekali lagi!");
    if (!r.error) bunyi(r.data ? "menang" : "salah");
    await load();
  }
  return (
    <div className="mt-4">
      <p><Ikon nama="bintang" className="text-brass" /> {list.reduce((a, x) => a + (x.score ?? 0), 0)} poin · {list.filter(x => x.solved).length}/{list.length} lokasi</p>
      <ol className="relative mt-3 rounded-lg bg-chart p-3 text-sea">
        {list.map((x, i) => {
          const locked = !x.solved && i !== current;
          return (
            <li key={x.id} className={`flex items-center gap-2 ${i % 2 ? "flex-row-reverse text-right" : ""}`}>
              <button disabled={locked} onClick={() => { setOpen(x.id); setMet(false); setMsg(""); setDraft(""); }} className={`my-2 w-3/5 rounded-full border-4 p-3 font-title text-lg ${x.solved ? "border-brass bg-brass/40" : locked ? "border-sea/20 opacity-50" : "animate-pulse border-seal bg-white"}`}>
                <Ikon nama={x.solved ? "lencana" : locked ? "gembok" : "penanda"} /> {x.place}
              </button>
              {i === current && data.me && <Avatar job={data.me.job} look={data.me.avatar.look} skin={data.me.avatar.skin} size={60} />}
            </li>
          );
        })}
      </ol>
      {current === -1 && <p className="mt-3 text-center text-2xl"><Ikon nama="piala" className="text-brass" /> Semua lokasi terbuka!</p>}
      {m && !met && !m.solved && status === "running" && <Dunia key={m.id} place={m.place} who={m.who} job={data.me?.job ?? "explorer"} look={data.me?.avatar.look} skin={data.me?.avatar.skin} onTalk={() => setMet(true)} onExit={() => setOpen(null)} />}
      {m && (met || m.solved || status !== "running") && (
        <div className="fixed inset-0 z-20 overflow-y-auto bg-sea/95 p-4">
          <div className="mx-auto max-w-xl">
            <button className="underline" onClick={() => setOpen(null)}><Ikon nama="kiri" /> Kembali ke peta</button>
            <h3 className="mt-3 font-title text-3xl text-brass">{m.place}</h3>
            {(() => { const nama = (m.solved && HADIAH[m.place]) || m.who; return <>
              <img className="mx-auto h-44" src={tokohUrl(nama)} alt={`Ilustrasi ${nama}`} />
              <p className="text-center font-title text-xl">{nama}</p><p className="text-center text-sm opacity-70">Ilustrasi rekaan</p>
            </>; })()}
            {m.solved ? <p className="mt-3 rounded-lg bg-chart p-4 text-lg text-sea"><Ikon nama="naskah" /> {m.reward ?? "Analisismu sudah tersimpan untuk dinilai guru."}</p> : <>
              <p className="mt-3 rounded-lg bg-chart p-4 text-lg text-sea"><Ikon nama="kunci" /> Pecahkan misi ini untuk membuka cerita. {m.text}</p>
              {status !== "running" ? <p className="mt-2">Misi terkunci sampai event berlangsung.</p>
                : m.options ? m.options.map(o => <button key={o} className="mt-3 block w-full rounded border-2 border-brass p-4 text-left text-lg" onClick={() => send(o)}>{o}</button>)
                : <><textarea className="field mt-3" rows={5} maxLength={2000} value={draft} onChange={e => setDraft(e.target.value)} /><button className="btn mt-2" disabled={!draft.trim()} onClick={() => send(draft)}>Kirim analisis</button></>}
            </>}
            {msg && <p role="alert" className="mt-3 rounded border border-seal p-3">{msg}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
