import { Link } from "react-router-dom";
import { FormEvent, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/auth";
import Kelas from "./Kelas";
import Acara from "./Acara";
import Avatar, { LOOKS, SKINS } from "../components/Avatar";
import Ikon from "../components/Ikon";

const JOBS = [
  { id: "explorer", name: "Explorer", task: "Menjelajah lokasi dan menemukan artefak." },
  { id: "historian", name: "Historian", task: "Meneliti sumber dan menyusun kronologi." },
  { id: "investigator", name: "Investigator", task: "Menghubungkan bukti dan sebab-akibat." },
  { id: "diplomat", name: "Diplomat", task: "Memahami perspektif dan bernegosiasi." },
  { id: "strategist", name: "Strategist", task: "Menganalisis situasi dan menyusun strategi." },
];
type Character = { profession_id: string; avatar: { look?: string; skin?: string } };

export default function Home() {
  const { session, profile, loading, error, reload } = useAuth();
  const [name, setName] = useState("");
  const [grade, setGrade] = useState(10);
  const [char, setChar] = useState<Character | null>(null);
  const [fetched, setFetched] = useState(false);
  const [editing, setEditing] = useState(false);
  const [look, setLook] = useState("pendek");
  const [skin, setSkin] = useState(SKINS[0]);
  const [job, setJob] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const id = profile?.id;

  useEffect(() => {
    if (!id) return;
    supabase!.from("characters").select("profession_id, avatar").eq("user_id", id).maybeSingle()
      .then(({ data, error }) => {
        if (error) setMsg(error.message);
        setChar(data as Character | null); setFetched(true);
      });
  }, [id]);

  if (loading) return <p className="p-8">Membuka arsip…</p>;
  if (!session) return <Navigate to="/" replace />;
  const out = <button className="mt-8 underline" onClick={() => supabase!.auth.signOut()}>Keluar</button>;
  if (!profile) return <main className="p-8"><p>Profil gagal dimuat: {error}</p><button className="btn mt-4" onClick={reload}>Coba lagi</button><br />{out}</main>;

  async function saveProfile(e: FormEvent) {
    e.preventDefault(); setBusy(true);
    const res = await supabase!.from("profiles").update({ display_name: name.trim(), grade }).eq("id", profile!.id);
    setBusy(false);
    if (res.error) setMsg(res.error.message); else await reload();
  }
  async function saveCharacter() {
    setBusy(true); setMsg("");
    const next = { profession_id: job, avatar: { look, skin } };
    const res = await supabase!.from("characters").upsert({ user_id: profile!.id, ...next });
    setBusy(false);
    if (res.error) return setMsg(res.error.message);
    setChar(next); setEditing(false);
  }
  const alert = msg && <p role="alert" className="mt-3 rounded border border-seal p-3">{msg}</p>;

  if (profile.role === "teacher") return <main className="mx-auto max-w-2xl p-8"><h1 className="text-4xl text-brass">Ruang Game Master</h1><Acara teacher /><Kelas teacher userId={profile.id} />{out}</main>;

  if (!profile.display_name) return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="mb-4 text-3xl">Daftarkan penjelajah</h1>
      <form onSubmit={saveProfile} className="space-y-4">
        <label className="block">Nama panggilan<input className="field" required minLength={2} maxLength={40} value={name} onChange={e => setName(e.target.value)} /></label>
        <label className="block">Kelas<select className="field" value={grade} onChange={e => setGrade(+e.target.value)}><option value={10}>X</option><option value={11}>XI</option><option value={12}>XII</option></select></label>
        <button className="btn" disabled={busy}>Simpan profil</button>
      </form>
      {alert}{out}
    </main>
  );

  if (!fetched) return <p className="p-8">Membuka arsip…</p>;

  if (!char || editing) return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="text-4xl text-brass">Siapkan karaktermu</h1>
      <div className="mt-4 flex justify-center rounded bg-chart p-3"><Avatar job={job} look={look} skin={skin} size={150} /></div>
      <h2 className="mt-6 text-2xl">Penampilan</h2>
      <div className="mt-2 flex flex-wrap gap-2">
        {LOOKS.map(l => <button key={l.id} aria-pressed={look === l.id} onClick={() => setLook(l.id)} className={`rounded border-2 px-4 py-2 ${look === l.id ? "border-brass bg-brass/20" : "border-chart/30"}`}>{l.name}</button>)}
      </div>
      <div className="mt-3 flex gap-3">
        {SKINS.map((c, i) => <button key={c} aria-label={`Warna kulit ${i + 1}`} aria-pressed={skin === c} onClick={() => setSkin(c)} style={{ background: c }} className={`h-10 w-10 rounded-full border-4 ${skin === c ? "border-brass" : "border-transparent"}`} />)}
      </div>
      <h2 className="mt-6 text-2xl">Profesi</h2>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        {JOBS.map(j => <button key={j.id} aria-pressed={job === j.id} onClick={() => setJob(j.id)} className={`rounded border-2 p-4 text-left ${job === j.id ? "border-brass bg-brass/20" : "border-chart/30"}`}><strong className="font-title text-xl">{j.name}</strong><br />{j.task}</button>)}
      </div>
      <button className="btn mt-6" disabled={!job || busy} onClick={saveCharacter}>Simpan karakter</button>
      {alert}<br />{out}
    </main>
  );

  const mine = JOBS.find(j => j.id === char.profession_id);
  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="text-4xl text-brass">Selamat datang, {profile.display_name}</h1>
      <section className="mt-6 flex items-center gap-4 rounded bg-chart p-4 text-sea">
        <Avatar job={char.profession_id} look={char.avatar.look} skin={char.avatar.skin} />
        <div><h2 className="text-2xl">{mine?.name}</h2><p>Kelas {["X", "XI", "XII"][(profile.grade ?? 10) - 10]}. {mine?.task}</p></div>
      </section>
      <button className="mt-2 underline" onClick={() => { setLook(char.avatar.look ?? "pendek"); setSkin(char.avatar.skin ?? SKINS[0]); setJob(char.profession_id); setEditing(true); }}>Ubah karakter</button>
      <h2 className="mt-8 text-2xl">Peta petualangan</h2>
      {profile.grade === 11 ? <section className="mt-2 rounded border-2 border-brass p-4">
        <h3 className="font-title text-xl">Level 1: Misteri Agustus 1945</h3>
        <p>Jelajahi peta, temui para pemandu, dan buka arsip Proklamasi.</p>
        <Link to="/petualangan" className="btn mt-3 inline-block">Masuk ke petualangan</Link>
      </section> : <section className="mt-2 rounded border-2 border-dashed border-brass p-4">
        <h3 className="font-title text-xl"><Ikon nama="gembok" /> Jalan Menuju Kemerdekaan</h3>
        <p>Chapter ini terbuka setelah misinya selesai dibangun dan guru memulai event.</p>
      </section>}
      <Acara />
      <Kelas userId={profile.id} />
      {out}
    </main>
  );
}
