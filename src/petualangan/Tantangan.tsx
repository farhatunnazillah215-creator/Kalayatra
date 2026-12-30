import { useState } from "react";
import Ikon from "../components/Ikon";
import type { Step } from "../systems/misi";
import { bunyi } from "../lib/suara";

const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b.length > 1 && b.every((v, i) => v === a[i]) ? [...b.slice(1), b[0]] : b;
};
const opsi = "w-full rounded border-2 border-sea/30 p-3 text-left hover:border-seal";

export default function Tantangan({ step, onDone }: { step: Step; onDone: () => void }) {
  if (step.type === "talk") return <Bicara lines={step.lines} onDone={onDone} />;
  if (step.type === "choice") return <Pilihan questions={step.questions} onDone={onDone} />;
  if (step.type === "match") return <Cocok pairs={step.pairs} onDone={onDone} />;
  if (step.type === "order") return <Urut items={step.items} onDone={onDone} />;
  return null;
}
function Bicara({ lines, onDone }: { lines: string[]; onDone: () => void }) {
  const [i, setI] = useState(0);
  return <>
    <p className="mt-2 text-xl">{lines[i]}</p>
    <button autoFocus className="btn mt-4" onClick={() => i + 1 < lines.length ? setI(i + 1) : onDone()}>{i + 1 < lines.length ? "Lanjut" : "Mengerti"}</button>
  </>;
}
type Q = Extract<Step, { type: "choice" }>["questions"];
function Pilihan({ questions, onDone }: { questions: Q; onDone: () => void }) {
  const [order] = useState(() => questions.map(q => shuffle(q.options.map((_, i) => i))));
  const [n, setN] = useState(0);
  const [hint, setHint] = useState(false);
  const q = questions[n];
  const pick = (i: number) => {
    if (i !== q.answer) { bunyi("salah"); return setHint(true); }
    bunyi("benar");
    setHint(false);
    n + 1 < questions.length ? setN(n + 1) : onDone();
  };
  return <>
    <p className="mt-2 text-lg font-semibold">{n + 1}/{questions.length}. {q.q}</p>
    <div className="mt-3 space-y-2">{order[n].map(i => <button key={`${n}-${i}`} className={opsi} onClick={() => pick(i)}>{q.options[i]}</button>)}</div>
    {hint && <p role="alert" className="mt-3 text-seal">Belum tepat. Petunjuk: {q.hint}</p>}
  </>;
}
function Cocok({ pairs, onDone }: { pairs: string[][]; onDone: () => void }) {
  const [roles] = useState(() => shuffle(pairs.map(p => p[1])));
  const [pick, setPick] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const check = () => {
    const ok = pairs.filter(([name, role]) => pick[name] === role).length;
    bunyi(ok === pairs.length ? "benar" : "salah");
    ok === pairs.length ? onDone() : setMsg(`${ok} dari ${pairs.length} pasangan sudah benar. Periksa lagi.`);
  };
  return <>
    {pairs.map(([name]) => <label key={name} className="mt-3 block font-semibold">{name}
      <select className="field mt-1 font-normal" value={pick[name] ?? ""} onChange={e => setPick({ ...pick, [name]: e.target.value })}>
        <option value="">Pilih peran</option>{roles.map(r => <option key={r}>{r}</option>)}
      </select></label>)}
    <button className="btn mt-4" onClick={check}>Periksa</button>
    {msg && <p role="alert" className="mt-3 text-seal">{msg}</p>}
  </>;
}
function Urut({ items, onDone }: { items: string[]; onDone: () => void }) {
  const [list, setList] = useState(() => shuffle(items));
  const [msg, setMsg] = useState("");
  const move = (i: number, d: number) => { const b = [...list]; [b[i], b[i + d]] = [b[i + d], b[i]]; setList(b); setMsg(""); };
  const check = () => {
    const ok = list.filter((v, i) => v === items[i]).length;
    bunyi(ok === items.length ? "benar" : "salah");
    ok === items.length ? onDone() : setMsg(`${ok} dari ${items.length} peristiwa sudah di posisi yang tepat.`);
  };
  return <>
    <ol className="mt-3 space-y-2">{list.map((v, i) => <li key={v} data-item={v} className="flex items-center gap-2 rounded border-2 border-sea/30 p-2">
      <span className="flex-1">{i + 1}. {v}</span>
      <button aria-label={`Naikkan: ${v}`} disabled={i === 0} className="rounded bg-sea px-3 py-2 text-chart disabled:opacity-30" onClick={() => move(i, -1)}><Ikon nama="atas" /></button>
      <button aria-label={`Turunkan: ${v}`} disabled={i === list.length - 1} className="rounded bg-sea px-3 py-2 text-chart disabled:opacity-30" onClick={() => move(i, 1)}><Ikon nama="bawah" /></button>
    </li>)}</ol>
    <button className="btn mt-4" onClick={check}>Periksa</button>
    {msg && <p role="alert" className="mt-3 text-seal">{msg}</p>}
  </>;
}
