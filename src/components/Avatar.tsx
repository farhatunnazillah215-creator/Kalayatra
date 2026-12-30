export const LOOKS = [{ id: "pendek", name: "Rambut pendek" }, { id: "panjang", name: "Rambut panjang" }, { id: "hijab", name: "Berhijab" }];
export const SKINS = ["#f2c9a0", "#d69c6d", "#a86f47"];
const SHIRT: Record<string, string> = { explorer: "#8a7a45", historian: "#7b4f8a", investigator: "#6b5138", diplomat: "#24456e", strategist: "#9e3b2f" };
const CSS = `.av-body{animation:av-bob 2.4s ease-in-out infinite}.av-arm{animation:av-wave 2.4s ease-in-out infinite;transform-origin:68px 76px}
.av-eye{animation:av-blink 4s infinite;transform-box:fill-box;transform-origin:center}
@keyframes av-bob{50%{transform:translateY(-3px)}}@keyframes av-wave{50%{transform:rotate(-12deg)}}@keyframes av-blink{94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}
@media(prefers-reduced-motion:reduce){.av-body,.av-arm,.av-eye{animation:none}}`;

export default function Avatar({ job, look = "pendek", skin = SKINS[0], size = 110 }: { job: string; look?: string; skin?: string; size?: number }) {
  const shirt = SHIRT[job] ?? "#56707a";
  const hair = "#2b1d16";
  const veil = "#2f6f6a";
  return (
    <svg width={size} height={size * 1.4} viewBox="0 0 100 140" role="img" aria-label={`Karakter ${job}`}>
      <style>{CSS}</style>
      <ellipse cx="50" cy="134" rx="26" ry="4" fill="#000" opacity=".2" />
      <path d="M38 105h10v26H36zM52 105h10l2 26H52z" fill="#33302e" />
      <g className="av-body">
        {look === "panjang" && <path d="M27 40q0-26 23-26t23 26v36H27z" fill={hair} />}
        <path d="M32 72q18-12 36 0l-3 38H35z" fill={shirt} />
        <path d="M34 74l-9 28" stroke={shirt} strokeWidth="9" strokeLinecap="round" />
        <circle cx="24" cy="105" r="4.5" fill={skin} />
        {look === "hijab" && <path d="M26 44q0-30 24-30t24 30q0 18 8 36-32 12-64 0 8-18 8-36z" fill={veil} />}
        <ellipse cx="50" cy="44" rx="19" ry="21" fill={skin} />
        {look !== "hijab" && <path d="M30 44q-3-27 20-27t20 27q-8-4-12-13-10 12-28 13z" fill={hair} />}
        <g fill="#222"><ellipse className="av-eye" cx="42" cy="46" rx="2.4" ry="3" /><ellipse className="av-eye" cx="58" cy="46" rx="2.4" ry="3" /></g>
        <path d="M43 55q7 6 14 0" fill="none" stroke="#7a3b2e" strokeWidth="2" strokeLinecap="round" />
        {job === "explorer" && <g fill="#b08d4f"><ellipse cx="50" cy="28" rx="29" ry="5" /><path d="M34 28q0-19 16-19t16 19z" /></g>}
        {job === "historian" && <g fill="none" stroke="#333" strokeWidth="1.6"><circle cx="42" cy="46" r="6" /><circle cx="58" cy="46" r="6" /><path d="M48 46h4" /></g>}
        {job === "investigator" && <g fill="#4a3826"><path d="M29 30q3-18 21-18t21 18z" /><path d="M56 27h23v5H58z" /></g>}
        {job === "diplomat" && <g><path d="M42 68l8 8 8-8z" fill="#fff" /><path d="M48 74h4l3 20-5 6-5-6z" fill="#c79a3b" /></g>}
        {job === "strategist" && <path d="M33 77l34 24" stroke="#c79a3b" strokeWidth="5" />}
        <g className="av-arm">
          <path d="M66 75l13 18" stroke={shirt} strokeWidth="9" strokeLinecap="round" />
          <circle cx="80" cy="95" r="4.5" fill={skin} />
          {job === "explorer" && <g><circle cx="82" cy="90" r="8" fill="#e8e4d4" stroke="#c79a3b" strokeWidth="3" /><path d="M82 85l2 5-2 5-2-5z" fill="#9e3b2f" /></g>}
          {job === "historian" && <g><path d="M72 82h19v18H72z" fill="#9e3b2f" /><path d="M75 85h13v3H75z" fill="#e8e4d4" /></g>}
          {job === "investigator" && <g fill="#bfe3f0" stroke="#c79a3b" strokeWidth="3"><circle cx="86" cy="80" r="8" /><path d="M81 87l-3 9" /></g>}
          {job === "diplomat" && <g><path d="M75 80h10v22H75z" fill="#e8e4d4" /><path d="M73 80h14M73 102h14" stroke="#c79a3b" strokeWidth="3" /></g>}
          {job === "strategist" && <g><path d="M68 82l8-3 8 3 8-3v18l-8 3-8-3-8 3z" fill="#e8e4d4" /><path d="M72 93l7-6 9 5" fill="none" stroke="#9e3b2f" strokeWidth="1.5" strokeDasharray="3 2" /></g>}
        </g>
      </g>
    </svg>
  );
}
