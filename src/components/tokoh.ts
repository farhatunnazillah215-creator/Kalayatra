// Ilustrasi tokoh bergaya animasi (SVG). Rekaan artistik, bukan potret akurat.
type Gaya = { kepala: "peci" | "sorban" | "mahkota" | "ikat" | "rambut" | "panjang"; baju: string; kulit?: string; kacamata?: boolean; dasi?: boolean; selempang?: boolean; kumis?: boolean; janggut?: boolean };
const GAYA: Record<string, Gaya> = {
  "Penjaga Prasasti": { kepala: "ikat", baju: "#9a6b3a", selempang: true, janggut: true },
  "Pelaut Sriwijaya": { kepala: "ikat", baju: "#2f6f78", selempang: true, kumis: true },
  "Saudagar Pasai": { kepala: "sorban", baju: "#3f7a52", selempang: true, janggut: true },
  "Arsiparis": { kepala: "panjang", baju: "#7a4f8a", kacamata: true },
  "Raja Mulawarman": { kepala: "mahkota", baju: "#a94436", selempang: true, kumis: true },
  "Dapunta Hyang": { kepala: "mahkota", baju: "#2f6f78", selempang: true },
  "Sultan Malik al-Saleh": { kepala: "sorban", baju: "#24416a", selempang: true, janggut: true },
  "Soekarno": { kepala: "peci", baju: "#f2ead8", dasi: true },
  "Sutan Sjahrir": { kepala: "rambut", baju: "#f2ead8" },
  "Sukarni": { kepala: "rambut", baju: "#7d7748", kumis: true },
  "Sayuti Melik": { kepala: "rambut", baju: "#8a8f96", kacamata: true, dasi: true },
  "Mahasiswi Reformasi": { kepala: "panjang", baju: "#d9ab49" },
};
export function tokohSvg(nama: string): string {
  const g = GAYA[nama] ?? { kepala: "rambut" as const, baju: "#56707a" };
  const skin = g.kulit ?? "#d49a6a", L = "#24170f", H = "#2f2019", E = "#d9ab49";
  const kepala = {
    peci: `<path d="M34 46q0-22 26-22t26 22q-8-10-26-10t-26 10z" fill="${H}"/><path d="M36 36l3-21q21-9 42 0l3 21q-24-9-48 0z" fill="#17130f"/>`,
    sorban: `<path d="M31 41q-4-34 29-34t29 34q-29-15-58 0z" fill="#f2ead8"/><path d="M34 25q26 14 52 0M38 15q22 12 44 0" fill="none"/><circle cx="60" cy="30" r="4" fill="${E}"/>`,
    mahkota: `<path d="M35 44q0-18 25-18t25 18q-25-10-50 0z" fill="${H}"/><path d="M34 35l-3-25 15 11 14-19 14 19 15-11-3 25q-26-10-52 0z" fill="${E}"/><circle cx="60" cy="24" r="4" fill="#a94436"/>`,
    ikat: `<path d="M34 48q-6-36 26-36t26 36q-9-13-26-13t-26 13z" fill="${H}"/><path d="M34 33q26-11 52 0l1 9q-27-10-54 0z" fill="#a94436"/>`,
    rambut: `<path d="M34 52q-7-39 26-39t26 39q-5-8-7-18-15 9-37 3-5 6-8 15z" fill="${H}"/>`,
    panjang: `<path d="M34 52q-7-39 26-39t26 39q-5-8-7-18-15 9-37 3-5 6-8 15z" fill="${H}"/>`,
  }[g.kepala];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="336" viewBox="0 0 120 168"><g stroke="${L}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
<ellipse cx="60" cy="160" rx="32" ry="5" fill="#000" opacity=".22" stroke="none"/>
<path d="M44 122h15l-2 30H45zM61 122h15l-1 30H63z" fill="#4a4038"/><path d="M45 148h13v10H38q0-9 7-10zM62 148h13q7 1 7 10H62z" fill="#3b2517"/>
${g.kepala === "panjang" ? `<path d="M28 46Q26 14 60 14t32 32q-2 24 6 44-16 8-24-2H46q-8 10-24 2 8-20 6-44z" fill="${H}"/>` : ""}
<path d="M42 85q-12 4-16 30l10 3 10-21zM78 85q12 4 16 30l-10 3-10-21z" fill="${g.baju}"/><circle cx="31" cy="121" r="6" fill="${skin}"/><circle cx="89" cy="121" r="6" fill="${skin}"/>
<path d="M42 84q18-9 36 0l3 42H39z" fill="${g.baju}"/><path d="M50 81l10 12 10-12" fill="#f8f2e2"/><path d="M60 93v28" fill="none"/>
${g.dasi ? `<path d="M57 90h6l3 20-6 7-6-7z" fill="#8c2f26"/>` : ""}${g.selempang ? `<path d="M43 87l34 32" fill="none" stroke="${E}" stroke-width="7"/><path d="M39 116h42v9H39z" fill="${E}"/>` : ""}
<circle cx="34" cy="55" r="5" fill="${skin}"/><circle cx="86" cy="55" r="5" fill="${skin}"/><path d="M35 46q0-26 25-26t25 26q0 32-25 36-25-4-25-36z" fill="${skin}"/>
${kepala}<path d="M43 47q5-3 10-1M67 46q5-2 10 1" fill="none"/>
<g stroke="none" fill="${L}"><ellipse cx="48" cy="55" rx="3.6" ry="4.6"/><ellipse cx="72" cy="55" rx="3.6" ry="4.6"/><circle cx="49.3" cy="53.4" r="1.3" fill="#fff"/><circle cx="73.3" cy="53.4" r="1.3" fill="#fff"/></g>
${g.kacamata ? `<g fill="none" stroke-width="1.8"><circle cx="48" cy="55" r="8.5"/><circle cx="72" cy="55" r="8.5"/><path d="M56 54q4-3 8 0"/></g>` : ""}
<path d="M60 59q-2 5 1 6" fill="none" stroke-width="1.6"/>${g.janggut ? `<path d="M40 66q8 8 20 1 12 7 20-1-3 22-20 23-17-1-20-23z" fill="${H}"/>` : ""}${g.kumis ? `<path d="M48 68q6-6 12 0 6-6 12 0-7 4-12 0-5 4-12 0z" fill="${H}"/>` : ""}
<path d="M53 72q7 5 14 0" fill="none" ${g.janggut ? `stroke="#e8c4a0"` : ""}/></g></svg>`;
}
export const tokohUrl = (nama: string) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(tokohSvg(nama));
