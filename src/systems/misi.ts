// Aturan misi, XP, dan arsip. Tidak bergantung pada React atau Phaser.
export type Question = { q: string; options: string[]; answer: number; hint: string };
export type Step = { goal: string } & (
  | { type: "talk"; at: string; lines: string[] }
  | { type: "collect"; items: string[] }
  | { type: "choice"; at: string; questions: Question[] }
  | { type: "match"; at: string; pairs: string[][] }
  | { type: "order"; at: string; items: string[] });
export type Mission = { id: string; title: string; xp: number; requires: string[]; achievement?: string; steps: Step[] };
export type Archive = { id: string; title: string; requires: string[]; minXp?: number; text: string[]; figures: string[]; timeline: string[][] };
export type Adventure = {
  id: string; version: number; title: string; grade: string; note: string;
  world: { width: number; height: number; start: { x: number; y: number } };
  places: { name: string; x: number; y: number; color: string }[];
  npcs: { id: string; name: string; x: number; y: number; color: string; idle: string }[];
  items: { id: string; name: string; x: number; y: number; text: string }[];
  missions: Mission[]; archives: Archive[]; sources: string[][];
};
export type Progress = { done: string[]; step: number; found: string[]; pos?: { x: number; y: number } };
export const emptyProgress: Progress = { done: [], step: 0, found: [] };

export const activeMission = (a: Adventure, p: Progress) =>
  a.missions.find(m => !p.done.includes(m.id) && m.requires.every(r => p.done.includes(r)));
export const xpOf = (a: Adventure, p: Progress) => a.missions.filter(m => p.done.includes(m.id)).reduce((n, m) => n + m.xp, 0);
export const levelOf = (xp: number) => Math.floor(xp / 150) + 1;
export const isOpen = (a: Adventure, p: Progress, x: Archive) => x.requires.every(r => p.done.includes(r)) && xpOf(a, p) >= (x.minXp ?? 0);

/** Id benda atau NPC yang perlu didatangi sekarang. */
export function targets(a: Adventure, p: Progress): string[] {
  const s = activeMission(a, p)?.steps[p.step];
  if (!s) return [];
  return s.type === "collect" ? s.items.filter(i => !p.found.includes(i)) : [s.at];
}
export function advance(a: Adventure, p: Progress): Progress {
  const m = activeMission(a, p);
  if (!m) return p;
  return p.step + 1 < m.steps.length ? { ...p, step: p.step + 1 } : { ...p, step: 0, done: [...p.done, m.id] };
}
export function collect(a: Adventure, p: Progress, id: string): Progress {
  const s = activeMission(a, p)?.steps[p.step];
  if (s?.type !== "collect" || !s.items.includes(id) || p.found.includes(id)) return p;
  const next = { ...p, found: [...p.found, id] };
  return s.items.every(i => next.found.includes(i)) ? advance(a, next) : next;
}
