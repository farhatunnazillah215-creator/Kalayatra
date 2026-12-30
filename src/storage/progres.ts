// Progres disimpan di IndexedDB; bila tidak tersedia, pakai localStorage.
import { emptyProgress, Progress } from "../systems/misi";
const STORE = "progres";
let db: Promise<IDBDatabase> | undefined;
function open() {
  return (db ??= new Promise((ok, fail) => {
    const r = indexedDB.open("kalayatra", 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fail(r.error);
  }));
}
export async function load(key: string): Promise<Progress> {
  try {
    const d = await open();
    const v = await new Promise<Progress | undefined>((ok, fail) => {
      const r = d.transaction(STORE).objectStore(STORE).get(key);
      r.onsuccess = () => ok(r.result); r.onerror = () => fail(r.error);
    });
    if (v) return v;
  } catch { /* lanjut ke cadangan */ }
  try { return JSON.parse(localStorage.getItem(key) ?? "null") ?? emptyProgress; } catch { return emptyProgress; }
}
export async function save(key: string, p: Progress): Promise<void> {
  try {
    const d = await open();
    await new Promise<void>((ok, fail) => {
      const t = d.transaction(STORE, "readwrite");
      t.objectStore(STORE).put(p, key);
      t.oncomplete = () => ok(); t.onerror = () => fail(t.error);
    });
  } catch {
    localStorage.setItem(key, JSON.stringify(p));
  }
}
