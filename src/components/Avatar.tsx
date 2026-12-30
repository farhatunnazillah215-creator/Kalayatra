export const LOOKS = [{ id: "pendek", name: "Rambut pendek" }, { id: "panjang", name: "Rambut panjang" }, { id: "hijab", name: "Berhijab" }];
export const SKINS = ["#f2c9a0", "#d69c6d", "#a86f47"];
// [baju, bayangan baju] per profesi
const SHIRT: Record<string, [string, string]> = {
  explorer: ["#a8955a", "#867541"], historian: ["#85588f", "#66416f"], investigator: ["#8a6a48", "#6b5036"],
  diplomat: ["#33588a", "#24416a"], strategist: ["#a94436", "#842f25"],
};
const LINE = "#24170f", HAIR = "#2f2019", SHINE = "#57402f", VEIL = "#2f7a72", VEIL_DARK = "#235c56", GOLD = "#d9ab49", PAPER = "#f1e6c6";
const CSS = `.av-body{animation:av-bob 2.8s ease-in-out infinite}.av-eye{animation:av-blink 4.5s infinite;transform-box:fill-box;transform-origin:center}
@keyframes av-bob{50%{transform:translateY(-2px)}}@keyframes av-blink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
@media(prefers-reduced-motion:reduce){.av-body,.av-eye{animation:none}}`;

export default function Avatar({ job, look = "pendek", skin = SKINS[0], size = 110 }: { job: string; look?: string; skin?: string; size?: number }) {
  const [shirt, shade] = SHIRT[job] ?? ["#5f7a85", "#47606a"];
  const hijab = look === "hijab";
  return (
    <svg width={size} height={size * 1.4} viewBox="0 0 120 168" role="img" aria-label={`Karakter ${job}`}>
      <style>{CSS}</style>
      <ellipse cx="60" cy="160" rx="32" ry="5" fill="#000" opacity=".22" />
      <g stroke={LINE} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
        {/* kaki dan sepatu */}
        <path d="M44 122h15l-2 30H45zM61 122h15l-1 30H63z" fill="#4a4038" />
        <path d="M45 148h13v10H38q0-9 7-10zM62 148h13q7 1 7 10H62z" fill="#6b432a" />
        <g className="av-body">
          {look === "panjang" && <path d="M28 46Q26 14 60 14t32 32q-2 24 6 44-16 8-24-2H46q-8 10-24 2 8-20 6-44z" fill={HAIR} />}
          {/* lengan */}
          <path d="M42 85q-12 4-16 30l10 3 10-21zM78 85q12 4 16 30l-10 3-10-21z" fill={shirt} />
          <circle cx="31" cy="121" r="6" fill={skin} />
          <circle cx="89" cy="121" r="6" fill={skin} />
          {/* badan */}
          <path d="M42 84q18-9 36 0l3 42H39z" fill={shirt} />
          <path d="M66 82q8 1 12 2l3 42H68z" fill={shade} stroke="none" />
          <path d="M42 84q18-9 36 0l3 42H39z" fill="none" />
          <path d="M50 81l10 12 10-12" fill={PAPER} />
          <path d="M60 93v24" fill="none" />
          <path d="M45 98h10v8H45zM65 98h10v8H65z" fill={shade} strokeWidth="1.6" />
          <path d="M39 117h42v8H39z" fill="#5a3a24" />
          <path d="M55 117h10v8H55z" fill={GOLD} strokeWidth="1.6" />
          {job === "diplomat" && <path d="M57 90h6l3 20-6 7-6-7z" fill={GOLD} strokeWidth="1.6" />}
          {job === "strategist" && <path d="M44 86l33 33" fill="none" stroke={GOLD} strokeWidth="4.5" />}
          {/* kepala */}
          {hijab && <path d="M29 50Q28 13 60 13t31 37q0 22 11 42-20 9-42 4-22 5-42-4 11-20 11-42z" fill={VEIL} />}
          {!hijab && <g fill={skin}><circle cx="34" cy="55" r="5" /><circle cx="86" cy="55" r="5" /></g>}
          <path d={hijab ? "M37 49q0-22 23-22t23 22q0 28-23 31-23-3-23-31z" : "M35 46q0-26 25-26t25 26q0 32-25 36-25-4-25-36z"} fill={skin} />
          {hijab
            ? <path d="M37 47q4-20 23-20t23 20q-13-10-23-10t-23 10z" fill={VEIL_DARK} strokeWidth="1.6" />
            : <g>
                <path d="M34 52q-7-37 26-37t26 37q-6-6-8-18-14 13-36 9-4 4-8 9z" fill={HAIR} />
                <path d="M47 24q9-6 20-2" fill="none" stroke={SHINE} strokeWidth="3" />
              </g>}
          {/* wajah */}
          <path d="M43 47q5-3 10-1M67 46q5-2 10 1" fill="none" />
          <g stroke="none">
            {[48, 72].map(x => <g key={x} className="av-eye"><ellipse cx={x} cy="55" rx="3.6" ry="4.8" fill={LINE} /><circle cx={x + 1.3} cy="53.2" r="1.4" fill="#fff" /></g>)}
            <ellipse cx="42" cy="65" rx="4.5" ry="2.6" fill="#d9705a" opacity=".4" />
            <ellipse cx="78" cy="65" rx="4.5" ry="2.6" fill="#d9705a" opacity=".4" />
          </g>
          <path d="M60 59q-2 5 1 6" fill="none" strokeWidth="1.6" />
          <path d="M53 70q7 5 14 0" fill="none" />
          {/* topi dan alat tiap profesi */}
          {job === "explorer" && <g><path d="M38 32q1-24 22-24t22 24z" fill="#c2a265" /><ellipse cx="60" cy="32" rx="35" ry="6" fill="#c2a265" /><path d="M39 26h42v5H39z" fill="#6b432a" /></g>}
          {job === "historian" && <g>
            <g fill="none" strokeWidth="1.8"><circle cx="48" cy="55" r="8" /><circle cx="72" cy="55" r="8" /><path d="M56 54q4-3 8 0" /></g>
            <path d="M75 108l22-4 3 24-22 4z" fill="#9e3b2f" /><path d="M81 112l12-2" fill="none" stroke={PAPER} />
          </g>}
          {job === "investigator" && <g>
            <path d="M37 31q3-23 23-23t23 23z" fill="#5a422d" /><path d="M28 32q32-9 64 0-32 7-64 0z" fill="#5a422d" /><path d="M39 25h42v5H39z" fill="#33241a" />
            <path d="M94 116l8-12" fill="none" stroke="#6b432a" strokeWidth="5" /><circle cx="105" cy="97" r="10" fill="#cfe9f2" /><path d="M100 95q2-4 6-4" fill="none" stroke="#fff" />
          </g>}
          {job === "explorer" && <g><circle cx="93" cy="114" r="10" fill={PAPER} /><path d="M93 107l3 7-3 7-3-7z" fill="#9e3b2f" strokeWidth="1.2" /></g>}
          {job === "diplomat" && <g><path d="M83 108l12-4 6 24-12 4z" fill={PAPER} /><path d="M81 109l16-6M87 133l16-6" fill="none" stroke={GOLD} strokeWidth="3.5" /></g>}
          {job === "strategist" && <g><path d="M76 108l10-4 10 4 10-4v22l-10 4-10-4-10 4z" fill={PAPER} /><path d="M80 122l9-7 11 6" fill="none" stroke="#9e3b2f" strokeDasharray="3 3" strokeWidth="1.6" /></g>}
        </g>
      </g>
    </svg>
  );
}
