import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import Ikon, { NamaIkon } from "./Ikon";
import { tokohUrl } from "./tokoh";
import { bunyi } from "../lib/suara";
import BANK from "../content/tantangan3d.json";
type Props = { place: string; who: string; job: string; look?: string; skin?: string; onTalk: () => void; onExit: () => void };

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
function grain(base: string) {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d")!; g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? "0,0,0" : "255,240,200"},${rnd(.04, .18)})`; g.fillRect(rnd(0, 256), rnd(0, 256), rnd(1, 4), rnd(1, 4)); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(24, 24); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export default function Dunia({ place, who, onTalk, onExit }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const keys = useRef(new Set<string>());
  const [got, setGot] = useState(0);
  const [close, setClose] = useState(false);
  const [fail, setFail] = useState(false);
  const [hearts, setHearts] = useState(3);
  const [quiz, setQuiz] = useState<number | null>(null);
  const [order, setOrder] = useState([0, 1, 2]);
  const [info, setInfo] = useState("");
  const [run, setRun] = useState(0);
  const game = useRef({ paused: false, hearts: 3, solve: (_i: number) => {}, home: () => {} });
  const soal = (BANK as Record<string, { q: string; options: string[]; answer: number; hint: string }[]>)[place] ?? BANK["Ruang Arsip"];
  const hurt = (text: string) => {
    const g = game.current;
    g.hearts--; setHearts(g.hearts); g.home();
    bunyi(g.hearts ? "salah" : "kena");
    setInfo(text);
    if (!g.hearts) g.paused = true;
  };
  const hurtRef = useRef(hurt);
  hurtRef.current = hurt;
  const answer = (i: number) => {
    const q = soal[quiz!];
    game.current.paused = false;
    if (i === q.answer) { game.current.solve(quiz!); bunyi("benar"); setInfo("Benar. Naskah berhasil dibuka."); }
    else hurt(`Belum tepat. Petunjuk: ${q.hint}`);
    setQuiz(null);
  };
  const restart = () => { game.current.hearts = 3; game.current.paused = false; setHearts(3); setGot(0); setClose(false); setInfo(""); setRun(run + 1); };

  useEffect(() => {
    const el = host.current!;
    const indoor = /Rumah|Ruang|Istana|Pegangsaan|Senayan/.test(place);
    const coast = /Palembang|Pasai|Rengasdengklok/.test(place);
    const city = /Jakarta/.test(place);
    let r: THREE.WebGLRenderer;
    try { r = new THREE.WebGLRenderer({ antialias: true }); } catch { setFail(true); return; }
    r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    r.shadowMap.enabled = true;
    el.appendChild(r.domElement);
    const scene = new THREE.Scene();
    const sky = indoor ? "#3b2c22" : coast ? "#a9d6ea" : city ? "#e9c49a" : "#b7d2c4";
    scene.background = new THREE.Color(sky);
    scene.fog = new THREE.Fog(sky, indoor ? 25 : 15, indoor ? 60 : 70);
    const cam = new THREE.PerspectiveCamera(70, 1, .1, 200);
    cam.rotation.order = "YXZ";
    scene.add(new THREE.HemisphereLight("#fff6e0", "#3d4a2c", indoor ? 1.4 : 1.8));
    const sun = new THREE.DirectionalLight("#ffd9a0", 2);
    sun.position.set(20, 30, 10); sun.castShadow = !indoor; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30 });
    scene.add(sun);

    const mat = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: .9, flatShading: true });
    const add = (geo: THREE.BufferGeometry, c: string | THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = scene) => {
      const m = new THREE.Mesh(geo, typeof c === "string" ? mat(c) : c);
      m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
    };
    const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
    const cyl = (a: number, b: number, h: number) => new THREE.CylinderGeometry(a, b, h, 8);
    const floor = add(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ map: grain(indoor ? "#7b5334" : coast ? "#c8ae77" : city ? "#8d857a" : "#5d7a3a"), roughness: 1 }), 0, 0, 0);
    floor.rotation.x = -Math.PI / 2;

    const limit = indoor ? 11 : 24;
    if (indoor) {
      for (const [x, z, w, d] of [[0, -12, 24, .4], [0, 12, 24, .4], [-12, 0, .4, 24], [12, 0, .4, 24]]) add(box(w, 6, d), "#e4d8bd", x, 3, z);
      for (let i = -9; i <= 9; i += 6) { add(box(2.2, 2.4, .2), "#8fb6c4", i, 3, -11.7); add(box(1.6, 3.5, .8), "#4a2f1d", -11.3, 1.75, i); }
      for (const [x, z] of [[-4, 0], [4, -3]]) { add(box(3, .2, 1.6), "#5b3a22", x, 1.1, z); for (const s of [-1.3, 1.3]) add(box(.2, 1.1, 1.2), "#3f2817", x + s, .55, z); add(cyl(.12, .18, .5), "#e0b04a", x, 1.45, z); }
      add(box(8, .04, 14), "#8c2f26", 0, .02, 0);
    } else {
      const path = add(box(3.5, .05, 48), "#a58a64", 0, .02, 0); path.castShadow = false;
      for (let i = 0; i < (city ? 26 : 90); i++) {
        const side = Math.random() < .5 ? -1 : 1, x = side * rnd(4, 28), z = rnd(-30, 28);
        if (city) {
          const h = rnd(3, 6);
          add(box(4, h, 4), ["#e8dcc0", "#d9b99b", "#c9d0c4"][i % 3], side * rnd(7, 22), h / 2, z);
          add(new THREE.ConeGeometry(3.3, 1.8, 4), "#9b4a32", scene.children.at(-1)!.position.x, h + .9, z).rotation.y = Math.PI / 4;
        } else if (coast) {
          const h = rnd(3, 6); add(cyl(.12, .25, h), "#7a5a38", x, h / 2, z);
          for (let k = 0; k < 6; k++) { const leaf = add(box(2.4, .06, .5), "#3f7d3a", x, h, z); leaf.rotation.set(0, k, -.35); leaf.translateX(1.1); }
        } else {
          const h = rnd(2, 5); add(cyl(.2, .35, h), "#5a4030", x, h / 2, z);
          for (let k = 0; k < 3; k++) add(new THREE.IcosahedronGeometry(rnd(1, 1.7)), ["#2f5d32", "#4a7a35", "#3b6b3a"][k], x + rnd(-.8, .8), h + rnd(0, 1.2), z + rnd(-.8, .8));
        }
      }
      if (coast) {
        add(box(60, .1, 200), new THREE.MeshStandardMaterial({ color: "#2f84a6", roughness: .2, metalness: .3 }), 60, .03, 0);
        add(box(2, .8, 5), "#6b4428", 27, .5, -6); add(cyl(.1, .1, 4), "#4a2f1d", 27, 2.5, -6); add(box(.05, 2, 2), "#efe6cf", 27, 3, -5);
      }
    }

    // tokoh
    const npc = new THREE.Group(); npc.position.set(0, 0, indoor ? -8 : -18); scene.add(npc);
    const tex = new THREE.TextureLoader().load(tokohUrl(who));
    tex.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    sprite.scale.set(2.4, 3.36, 1); sprite.position.y = 1.65; npc.add(sprite);

    // petunjuk: gulungan naskah bercahaya
    const clues = (indoor ? [[-7, 5], [7, 1], [-6, -6]] : [[-6, 8], [7, -2], [-5, -11]]).map(([x, z]) => {
      const g = new THREE.Group(); g.position.set(x, 1, z); scene.add(g);
      add(cyl(.18, .18, .8), "#f0e2b8", 0, 0, 0, g).rotation.z = 1.2;
      add(new THREE.TorusGeometry(.6, .04, 8, 32), new THREE.MeshBasicMaterial({ color: "#ffd45c" }), 0, 0, 0, g);
      return g;
    });

    // rintangan: Kabut Lupa bergerak menyapu jalan di depan tiap naskah
    const fogs = clues.map((c, i) => {
      const m = add(new THREE.IcosahedronGeometry(.8, 1), new THREE.MeshStandardMaterial({ color: "#3b2a55", emissive: "#5a2f7a", transparent: true, opacity: .85, flatShading: true }), c.position.x, 1.2, c.position.z + 2.2);
      return { m, x: c.position.x, speed: 1.1 + i * .35 };
    });
    const home = () => cam.position.set(0, 1.7, indoor ? 8 : 16);
    game.current.home = () => { home(); keys.current.clear(); };
    game.current.solve = i => { clues[i].visible = false; fogs[i].m.visible = false; setGot(++count); };
    home();
    let yaw = 0, pitch = 0, drag: [number, number] | null = null, raf = 0, last = performance.now(), count = 0, was = false, clock = 0;
    const down = (e: PointerEvent) => { drag = [e.clientX, e.clientY]; };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      yaw -= (e.clientX - drag[0]) * .005; pitch = Math.max(-.7, Math.min(.7, pitch - (e.clientY - drag[1]) * .004));
      drag = [e.clientX, e.clientY];
    };
    const up = () => { drag = null; keys.current.clear(); };
    const kd = (e: KeyboardEvent) => { if (e.key.startsWith("Arrow")) e.preventDefault(); keys.current.add(e.key.toLowerCase()); };
    const ku = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase());
    r.domElement.style.touchAction = "none";
    r.domElement.addEventListener("pointerdown", down);
    addEventListener("pointermove", move); addEventListener("pointerup", up);
    addEventListener("keydown", kd); addEventListener("keyup", ku);
    const size = () => { r.setSize(el.clientWidth, el.clientHeight); cam.aspect = el.clientWidth / el.clientHeight; cam.updateProjectionMatrix(); };
    size(); addEventListener("resize", size);

    const frame = (now: number) => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      const g = game.current;
      if (g.paused) { keys.current.clear(); r.render(scene, cam); raf = requestAnimationFrame(frame); return; }
      clock += dt;
      const k = keys.current, on = (...n: string[]) => n.some(x => k.has(x)) ? 1 : 0;
      yaw += (on("arrowleft", "q") - on("arrowright", "e")) * 2 * dt;
      const f = on("w", "arrowup") - on("s", "arrowdown"), s = on("d") - on("a"), v = (on("shift") ? 8 : 5) * dt;
      const p = cam.position;
      p.x = Math.max(-limit, Math.min(limit, p.x + (-Math.sin(yaw) * f + Math.cos(yaw) * s) * v));
      p.z = Math.max(-limit, Math.min(limit, p.z + (-Math.cos(yaw) * f - Math.sin(yaw) * s) * v));
      p.y = 1.7 + (f || s ? Math.sin(now / 110) * .06 : 0);
      cam.rotation.set(pitch, yaw, 0);
      clues.forEach((c, i) => {
        c.rotation.y = now / 700;
        if (c.visible && !g.paused && Math.hypot(p.x - c.position.x, p.z - c.position.z) < 1.8) {
          g.paused = true; keys.current.clear(); setInfo(""); setOrder([0, 1, 2].sort(() => Math.random() - .5)); setQuiz(i);
        }
      });
      fogs.forEach(f => {
        f.m.position.x = f.x + Math.sin(clock * f.speed) * 6;
        f.m.rotation.y = clock;
        if (f.m.visible && !g.paused && Math.hypot(p.x - f.m.position.x, p.z - f.m.position.z) < 1.1) hurtRef.current("Kamu tersentuh Kabut Lupa dan kembali ke titik awal.");
      });
      npc.rotation.y = Math.atan2(p.x - npc.position.x, p.z - npc.position.z);
      const isNear = Math.hypot(p.x - npc.position.x, p.z - npc.position.z) < 4;
      if (isNear !== was) { was = isNear; setClose(isNear); }
      r.render(scene, cam);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", move); removeEventListener("pointerup", up);
      removeEventListener("keydown", kd); removeEventListener("keyup", ku); removeEventListener("resize", size);
      r.dispose(); r.forceContextLoss(); r.domElement.remove();
    };
  }, [place, who, run]);

  const hold = (key: string, nama: NamaIkon, label: string) => (
    <button aria-label={label} className="flex h-14 w-14 items-center justify-center touch-none select-none rounded-full bg-chart/80 text-2xl text-sea" onPointerDown={() => keys.current.add(key)} onPointerUp={() => keys.current.delete(key)} onPointerLeave={() => keys.current.delete(key)}><Ikon nama={nama} /></button>
  );
  return (
    <div className="fixed inset-0 z-30 bg-sea">
      <div ref={host} className="h-full w-full" />
      <div className="absolute inset-x-0 top-0 flex justify-between gap-2 bg-black/50 p-3">
        <button className="underline" onClick={onExit}><Ikon nama="kiri" /> Peta</button>
        <strong className="font-title text-2xl text-brass">{place}</strong>
        <span>Nyawa {hearts}/3 · <Ikon nama="naskah" /> {got}/3</span>
      </div>
      {fail && <p className="absolute inset-x-4 top-20">Perangkat ini tidak mendukung tampilan 3D.</p>}
      {info && <p role="status" className="absolute inset-x-4 top-16 mx-auto max-w-lg rounded bg-black/75 p-3 text-center">{info}</p>}
      {quiz !== null && <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/60 p-4">
        <div role="dialog" aria-modal="true" className="w-full max-w-lg rounded-lg border-4 border-brass bg-chart p-5 text-sea">
          <p className="font-title text-2xl">Segel naskah</p><p className="mt-2 text-lg font-semibold">{soal[quiz].q}</p>
          {order.map(i => <button key={i} className="mt-3 block w-full rounded border-2 border-sea/30 p-3 text-left hover:border-seal" onClick={() => answer(i)}>{soal[quiz].options[i]}</button>)}
        </div>
      </div>}
      {hearts === 0 && <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/80 p-4 text-center">
        <p className="font-title text-4xl text-brass">Ingatan waktu memudar</p><p className="mt-2">Nyawamu habis. Ulangi ekspedisi ini.</p>
        <button className="btn mt-4" onClick={restart}>Coba lagi</button>
      </div>}
      <div className="absolute bottom-4 left-4 grid grid-cols-3 gap-1">
        <span />{hold("w", "atas", "Maju")}<span />{hold("a", "kiri", "Kiri")}{hold("s", "bawah", "Mundur")}{hold("d", "kanan", "Kanan")}
      </div>
      <div className="absolute bottom-4 right-4 max-w-[45%] text-right">
        {close && got === 3 ? <button className="btn text-xl" onClick={onTalk}><Ikon nama="dialog" /> Bicara dengan {who}</button>
          : <p className="rounded bg-black/60 p-3">{got < 3 ? "Buka 3 naskah dengan menjawab teka-tekinya. Hindari Kabut Lupa. WASD untuk berjalan, seret layar untuk menoleh." : `Temui ${who} di ujung depan!`}</p>}
      </div>
    </div>
  );
}
