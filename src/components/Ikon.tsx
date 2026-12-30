// Ikon garis buatan sendiri, mengikuti warna teks (currentColor). Tanpa emoji, tanpa dependency.
const PATHS = {
  naskah: "M7 3h11v15a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-2h11v2a3 3 0 0 0 1 2M7 3v13M10 7h5M10 11h5",
  dialog: "M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5",
  bintang: "M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6-4.5-4.2 6.1-.8z",
  lencana: "M12 3a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM8.5 14L7 21l5-2.5 5 2.5-1.5-7M9.8 9l1.6 1.6 3-3",
  gembok: "M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11M12 15v2.5",
  penanda: "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 7a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z",
  kunci: "M8 8a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zM12.5 12.5H21M17 12.5V16M20 12.5V15",
  pengumuman: "M4 10v4h3l9 5V5l-9 5zM7 14l1.5 6h3L10 15M19 9.5a4 4 0 0 1 0 5",
  piala: "M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 20h8M9.5 17h5v3h-5z",
  jam: "M12 4a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zM12 8v4.5l3 2",
  atas: "M5 15l7-7 7 7",
  bawah: "M5 9l7 7 7-7",
  kiri: "M15 5l-7 7 7 7",
  kanan: "M9 5l7 7-7 7",
};
export type NamaIkon = keyof typeof PATHS;
export default function Ikon({ nama, className = "" }: { nama: NamaIkon; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`inline-block h-[1.15em] w-[1.15em] shrink-0 align-[-0.2em] ${className}`}>
      <path d={PATHS[nama]} />
    </svg>
  );
}
