// Efek suara dibuat dengan Web Audio: tanpa berkas, tetap jalan saat offline.
let ctx: AudioContext | undefined;
export const senyap = () => { try { return localStorage.getItem("kalayatra-senyap") === "1"; } catch { return false; } };
export const setSenyap = (v: boolean) => { try { localStorage.setItem("kalayatra-senyap", v ? "1" : "0"); } catch { /* abaikan */ } };
const NADA = { klik: [520], benar: [523, 659, 784], salah: [220, 165], kena: [140, 100], menang: [523, 659, 784, 1047] };
export function bunyi(jenis: keyof typeof NADA) {
  if (senyap()) return;
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
    NADA[jenis].forEach((f, i) => {
      const t = ctx!.currentTime + i * 0.09, o = ctx!.createOscillator(), g = ctx!.createGain();
      o.type = jenis === "salah" || jenis === "kena" ? "square" : "triangle";
      o.frequency.value = f;
      g.gain.setValueAtTime(o.type === "square" ? 0.07 : 0.16, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      o.connect(g).connect(ctx!.destination);
      o.start(t); o.stop(t + 0.13);
    });
  } catch { /* perangkat tanpa audio */ }
}
/** Semua tombol, tautan, dan pilihan berbunyi saat ditekan. */
export function pasangBunyiKlik() {
  document.addEventListener("click", e => {
    const el = (e.target as Element).closest("button, a, select, input[type=checkbox]");
    if (el && !(el as HTMLButtonElement).disabled) bunyi("klik");
  }, true);
}
