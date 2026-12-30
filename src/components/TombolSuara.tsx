import { useState } from "react";
import { senyap, setSenyap } from "../lib/suara";
export default function TombolSuara() {
  const [off, setOff] = useState(senyap);
  return <button aria-pressed={!off} className="fixed bottom-1 left-1/2 z-50 -translate-x-1/2 rounded-full border border-brass bg-sea/90 px-3 py-1 text-sm text-chart"
    onClick={() => { setSenyap(!off); setOff(!off); }}>Suara: {off ? "mati" : "nyala"}</button>;
}
