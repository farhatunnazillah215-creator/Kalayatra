import { useEffect, useState } from "react";
import Ikon from "../components/Ikon";
// jawaban benar selalu di urutan pertama; diacak saat tampil
const BANK: Record<string, string[][]> = {
  X: [["Kerajaan yang meninggalkan prasasti Yupa", "Kutai", "Sriwijaya", "Demak"], ["Raja Majapahit pada masa puncak kejayaan", "Hayam Wuruk", "Ken Arok", "Purnawarman"], ["Kerajaan Islam besar pertama di Jawa", "Demak", "Ternate", "Gowa"], ["Sumpah Palapa diucapkan oleh", "Gajah Mada", "Raden Wijaya", "Balaputradewa"]],
  XI: [["Proklamasi dibacakan pada", "17 Agustus 1945", "1 Juni 1945", "18 Agustus 1945"], ["Bendera pusaka dijahit oleh", "Fatmawati", "S.K. Trimurti", "Kartini"], ["Lembaga yang dibentuk sesudah BPUPKI", "PPKI", "PETA", "PUTERA"], ["Perwira Jepang yang rumahnya dipakai merumuskan naskah", "Maeda", "Imamura", "Terauchi"]],
  XII: [["Konferensi Asia-Afrika 1955 digelar di", "Bandung", "Jakarta", "Bogor"], ["Pemilu pertama Indonesia diadakan pada", "1955", "1945", "1971"], ["Trikora berkaitan dengan", "Irian Barat", "Timor Timur", "Malaysia"], ["Soeharto mundur pada", "21 Mei 1998", "11 Maret 1966", "5 Juli 1959"]],
};
const mix = (a: string[]) => [...a].sort(() => Math.random() - 0.5);

export default function Pid() {
  const [level, setLevel] = useState("");
  const [n, setN] = useState(0);
  const [opts, setOpts] = useState<string[]>([]);
  const [show, setShow] = useState(false);
  const [time, setTime] = useState(30);
  const [score, setScore] = useState([0, 0, 0, 0, 0, 0]);
  const item = BANK[level]?.[n];
  useEffect(() => { if (item) { setOpts(mix(item.slice(1))); setShow(false); setTime(30); } }, [item]);
  useEffect(() => { if (!item || show || time === 0) return; const t = setTimeout(() => setTime(time - 1), 1000); return () => clearTimeout(t); }, [item, show, time]);
  if (!level) return (
    <main className="p-8 text-center"><h1 className="text-6xl text-brass">Arena Kuis Kalayatra</h1>
      {Object.keys(BANK).map(k => <button key={k} className="btn m-4 text-4xl" onClick={() => { setN(0); setLevel(k); }}>Kelas {k}</button>)}</main>
  );
  return (
    <main className="p-6 text-center">
      {item ? <>
        <p className="text-3xl">Soal {n + 1}/{BANK[level].length} · <Ikon nama="jam" /> {time}</p>
        <h1 className="my-8 text-5xl">{item[0]}</h1>
        <div className="grid gap-4 md:grid-cols-3">
          {opts.map(o => <div key={o} className={`rounded-xl border-4 p-10 text-4xl ${show && o === item[1] ? "border-brass bg-brass text-sea" : "border-chart/40"}`}>{o}</div>)}
        </div>
        <button className="btn mt-8 text-2xl" onClick={() => show ? setN(n + 1) : setShow(true)}>{show ? "Lanjut" : "Buka jawaban"}</button>
      </> : <><h1 className="text-6xl text-brass"><Ikon nama="piala" /> Selesai!</h1><button className="btn mt-6" onClick={() => { setLevel(""); setScore([0, 0, 0, 0, 0, 0]); }}>Main lagi</button></>}
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        {score.map((s, i) => <button key={i} className="rounded-lg bg-chart px-6 py-4 text-2xl text-sea" onClick={() => setScore(score.map((v, j) => j === i ? v + 10 : v))}>Tim {i + 1}: {s}</button>)}
      </div>
      <p className="mt-2">Ketuk tim yang menjawab benar untuk menambah 10 poin.</p>
    </main>
  );
}
