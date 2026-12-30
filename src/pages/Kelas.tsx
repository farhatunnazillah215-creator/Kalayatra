import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

type Student = { id: string; name: string | null; job: string | null; team: string | null };
type Klass = { id: string; name: string; grade: number; code: string; team_size: number; students: Student[]; teams: { id: string; name: string }[] };

export default function Kelas({ teacher, userId }: { teacher?: boolean; userId: string }) {
  const [list, setList] = useState<Klass[] | null>(null);
  const [msg, setMsg] = useState("");
  const [code, setCode] = useState("");
  const [className, setClassName] = useState("");
  const [grade, setGrade] = useState(10);
  const [size, setSize] = useState(5);
  const [team, setTeam] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await supabase!.rpc("class_overview");
    if (error) setMsg(error.message); else setList(data as Klass[]);
  }, []);
  // disegarkan tiap 5 detik; Realtime menyusul di Phase 6
  useEffect(() => { load(); const t = setInterval(load, 5000); return () => clearInterval(t); }, [load]);

  async function run(fn: string, args: Record<string, unknown> = {}) {
    setMsg("");
    const { error } = await supabase!.rpc(fn, args);
    if (error) setMsg(error.message);
    await load();
  }
  const who = (s: Student) => `${s.name ?? "Tanpa nama"}${s.job ? ` (${s.job})` : ""}`;

  return (
    <section className="mt-8">
      <h2 className="text-2xl">{teacher ? "Kelas yang kamu ajar" : "Kelas dan tim"}</h2>
      {msg && <p role="alert" className="mt-2 rounded border border-seal p-3">{msg}</p>}
      {!list && <p>Memuat kelas…</p>}
      {teacher && (
        <div className="mt-3 space-y-2">
          <input className="field" placeholder="Nama kelas, misalnya XI IPS 1" value={className} onChange={e => setClassName(e.target.value)} />
          <label className="block">Tingkat<select className="field" value={grade} onChange={e => setGrade(+e.target.value)}><option value={10}>X</option><option value={11}>XI</option><option value={12}>XII</option></select></label>
          <label className="block">Anggota per tim<input className="field" type="number" min={2} max={8} value={size} onChange={e => setSize(+e.target.value)} /></label>
          <button className="btn" disabled={!className.trim()} onClick={async () => { await run("create_class", { p_name: className.trim(), p_grade: grade, p_size: size }); setClassName(""); }}>Buat kelas</button>
        </div>
      )}
      {!teacher && list?.length === 0 && (
        <div className="mt-3 space-y-2">
          <input className="field uppercase" placeholder="Kode kelas dari guru" maxLength={6} value={code} onChange={e => setCode(e.target.value)} />
          <button className="btn" disabled={code.trim().length !== 6} onClick={() => run("join_class", { p_code: code })}>Gabung kelas</button>
        </div>
      )}
      {list?.map(c => {
        const myTeam = c.students.find(s => s.id === userId)?.team;
        const loose = c.students.filter(s => !s.team);
        return (
          <article key={c.id} className="mt-5 rounded border border-brass p-4">
            <h3 className="font-title text-2xl">{c.name}</h3>
            <p>Kode kelas: <strong className="select-all text-2xl tracking-widest text-brass">{c.code}</strong>, {c.students.length} siswa</p>
            {c.teams.map(t => {
              const members = c.students.filter(s => s.team === t.id);
              return (
                <div key={t.id} className="mt-3 rounded bg-chart p-3 text-sea">
                  <strong>{t.name}</strong> ({members.length}/{c.team_size})
                  <ul>{members.map(s => <li key={s.id}>{who(s)}</li>)}</ul>
                  {teacher && <button className="underline text-seal" onClick={() => { if (window.confirm(`Hapus tim ${t.name}?`)) run("delete_team", { p_team: t.id }); }}>Hapus tim</button>}
                  {!teacher && !myTeam && members.length < c.team_size && <button className="underline" onClick={() => run("join_team", { p_team: t.id })}>Gabung tim ini</button>}
                  {!teacher && myTeam === t.id && <button className="underline" onClick={() => run("leave_team")}>Keluar dari tim</button>}
                </div>
              );
            })}
            {(teacher || !myTeam) && (
              <div className="mt-3 flex gap-2">
                <input className="field" placeholder="Nama tim baru" maxLength={30} value={team} onChange={e => setTeam(e.target.value)} />
                <button className="btn" disabled={team.trim().length < 2} onClick={async () => { await run("create_team", { p_class: c.id, p_name: team }); setTeam(""); }}>Buat tim</button>
              </div>
            )}
            {loose.length > 0 && <p className="mt-3">Belum punya tim: {loose.map(who).join(", ")}</p>}
          </article>
        );
      })}
    </section>
  );
}
