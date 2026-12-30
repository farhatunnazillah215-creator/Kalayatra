// Scene Phaser: hanya menggambar peta, menggerakkan karakter, dan melaporkan objek terdekat.
import Phaser from "phaser";
import type { Adventure } from "../systems/misi";
export type Peta = {
  setTargets: (ids: string[], hidden: string[]) => void;
  setPaused: (paused: boolean) => void;
  press: (dir: Dir, down: boolean) => void;
  position: () => { x: number; y: number };
  destroy: () => void;
};
export type Dir = "up" | "down" | "left" | "right";
type Opts = { data: Adventure; start: { x: number; y: number }; low: boolean; shirt: string; skin: string; onNear: (id: string | null) => void; onUse: () => void };

export function buatPeta(parent: HTMLElement, o: Opts): Peta {
  const { data } = o;
  const held = new Set<Dir>();
  let targets: string[] = [], hidden: string[] = [], paused = false;
  let scene: Scene | undefined;
  const hex = (c: string) => Phaser.Display.Color.HexStringToColor(c).color;

  class Scene extends Phaser.Scene {
    hero!: Phaser.Physics.Arcade.Sprite;
    things = new Map<string, Phaser.GameObjects.Container>();
    keys!: Record<string, Phaser.Input.Keyboard.Key>;
    mark!: Phaser.GameObjects.Triangle;
    arrow!: Phaser.GameObjects.Triangle;
    goal: Phaser.Math.Vector2 | null = null;
    near: string | null = null;

    person(key: string, shirt: string, skin: string) {
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      // dua bingkai: kaki rapat dan kaki melangkah
      [0, 1].forEach(f => {
        const x = f * 40;
        g.fillStyle(0x000000, 0.2).fillEllipse(x + 20, 56, 28, 7);
        g.fillStyle(0x3b302a).fillRect(x + 11 - f * 3, 42, 7, 14).fillRect(x + 22 + f * 3, 42, 7, 14);
        g.fillStyle(hex(shirt)).fillRoundedRect(x + 8, 24, 24, 22, 6);
        g.fillStyle(hex(skin)).fillCircle(x + 20, 15, 11);
        g.fillStyle(0x2f2019).fillRoundedRect(x + 8, 2, 24, 11, 6);
        g.fillStyle(0x24170f).fillCircle(x + 16, 16, 1.8).fillCircle(x + 24, 16, 1.8);
      });
      g.generateTexture(key, 80, 60);
      g.destroy();
      const t = this.textures.get(key);
      t.add(0, 0, 0, 0, 40, 60);
      t.add(1, 0, 40, 0, 40, 60);
    }

    create() {
      scene = this;
      const { width: W, height: H } = data.world;
      const g = this.add.graphics();
      g.fillStyle(0x7f9a6a).fillRect(0, 0, W, H);
      g.fillStyle(0x4f86a0).fillRect(1060, 0, 60, H); // sungai
      g.lineStyle(56, 0xcdb98a).lineBetween(270, 370, 1330, 370).lineBetween(800, 300, 800, 780).lineBetween(300, 780, 800, 780).lineBetween(270, 300, 270, 780);
      g.fillStyle(0x8a6a48).fillRect(1055, 340, 70, 60); // jembatan
      if (!o.low) {
        const rnd = new Phaser.Math.RandomDataGenerator(["kalayatra"]);
        for (let i = 0; i < 70; i++) {
          const x = rnd.between(40, W - 40), y = rnd.between(500, H - 40);
          if ((x > 180 && x < 900 && y < 840) || (x > 1020 && x < 1160)) continue;
          g.fillStyle(0x4e7048).fillCircle(x, y, 18); g.fillStyle(0x5f8456).fillCircle(x - 5, y - 6, 11);
        }
      }
      const walls = this.physics.add.staticGroup();
      data.places.forEach(p => {
        g.fillStyle(hex(p.color)).fillRect(p.x - 80, p.y - 60, 160, 90);
        g.fillStyle(0x5a3a2c).fillTriangle(p.x - 98, p.y - 58, p.x + 98, p.y - 58, p.x, p.y - 118);
        g.fillStyle(0x2f2019).fillRect(p.x - 14, p.y - 8, 28, 38);
        g.fillStyle(0xf1e6c6).fillRect(p.x - 62, p.y - 36, 28, 24).fillRect(p.x + 34, p.y - 36, 28, 24);
        this.add.text(p.x, p.y - 134, p.name, { fontFamily: "sans-serif", fontSize: "17px", color: "#f1e6c6", backgroundColor: "#0f2a3a", padding: { x: 8, y: 4 } }).setOrigin(0.5);
        const wall = this.add.zone(p.x, p.y - 30, 160, 110);
        this.physics.add.existing(wall, true); walls.add(wall);
      });

      this.person("hero", o.shirt, o.skin);
      data.npcs.forEach(n => {
        this.person(n.id, n.color, "#c98e60");
        const label = this.add.text(0, -42, n.name.split(",")[0], { fontFamily: "sans-serif", fontSize: "14px", color: "#0f2a3a", backgroundColor: "#e8e4d4", padding: { x: 5, y: 2 } }).setOrigin(0.5);
        this.things.set(n.id, this.add.container(n.x, n.y, [this.add.sprite(0, 0, n.id, 0), label]).setDepth(n.y));
      });
      data.items.forEach(i => {
        const paper = this.add.graphics();
        paper.fillStyle(0xf1e6c6).fillRect(-11, -14, 22, 28).lineStyle(2, 0x9e3b2f).strokeRect(-11, -14, 22, 28);
        paper.lineBetween(-6, -5, 6, -5).lineBetween(-6, 1, 6, 1).lineBetween(-6, 7, 2, 7);
        this.things.set(i.id, this.add.container(i.x, i.y, [paper]).setDepth(i.y));
      });

      this.anims.create({ key: "walk", frames: this.anims.generateFrameNumbers("hero", { frames: [0, 1] }), frameRate: 6, repeat: -1 });
      this.hero = this.physics.add.sprite(o.start.x, o.start.y, "hero", 0).setCollideWorldBounds(true);
      this.hero.body!.setSize(20, 14).setOffset(10, 44);
      this.physics.world.setBounds(0, 0, W, H);
      this.physics.add.collider(this.hero, walls);
      this.cameras.main.setBounds(0, 0, W, H).startFollow(this.hero, true);
      this.mark = this.add.triangle(0, 0, 0, 0, 24, 0, 12, 18, 0xf2c14e).setStrokeStyle(2, 0x24170f).setDepth(5000);
      this.arrow = this.add.triangle(0, 0, 0, 0, 22, 9, 0, 18, 0xf2c14e).setStrokeStyle(2, 0x24170f).setDepth(5000);
      this.keys = this.input.keyboard!.addKeys("W,A,S,D,UP,LEFT,DOWN,RIGHT,E,SPACE", false) as Scene["keys"];
      this.input.on("pointerdown", (p: Phaser.Input.Pointer) => { if (!paused) this.goal = new Phaser.Math.Vector2(p.worldX, p.worldY); });
      this.apply();
    }

    apply() { this.things.forEach((t, id) => t.setVisible(!hidden.includes(id))); }

    update(time: number) {
      if (!this.hero) return;
      const k = this.keys, hero = this.hero;
      let x = 0, y = 0;
      if (!paused) {
        x = Number(k.D.isDown || k.RIGHT.isDown || held.has("right")) - Number(k.A.isDown || k.LEFT.isDown || held.has("left"));
        y = Number(k.S.isDown || k.DOWN.isDown || held.has("down")) - Number(k.W.isDown || k.UP.isDown || held.has("up"));
        if (x || y) this.goal = null;
        else if (this.goal) {
          if (Phaser.Math.Distance.Between(hero.x, hero.y, this.goal.x, this.goal.y) < 8) this.goal = null;
          else { x = this.goal.x - hero.x; y = this.goal.y - hero.y; }
        }
      }
      const v = new Phaser.Math.Vector2(x, y).normalize().scale(230);
      hero.setVelocity(v.x, v.y).setDepth(hero.y);
      if (x || y) { hero.anims.play("walk", true); if (x) hero.setFlipX(x < 0); }
      else { hero.anims.stop(); hero.setFrame(0); }

      let near: string | null = null, best = 70;
      this.things.forEach((t, id) => {
        const d = Phaser.Math.Distance.Between(hero.x, hero.y, t.x, t.y);
        if (t.visible && d < best) { best = d; near = id; }
      });
      if (near !== this.near) { this.near = near; o.onNear(near); }
      if (!paused && near && (Phaser.Input.Keyboard.JustDown(k.E) || Phaser.Input.Keyboard.JustDown(k.SPACE))) o.onUse();

      // penanda tujuan terdekat dan panah penunjuk arah
      const list = targets.map(id => this.things.get(id)!).filter(Boolean)
        .sort((a, b) => Phaser.Math.Distance.Between(hero.x, hero.y, a.x, a.y) - Phaser.Math.Distance.Between(hero.x, hero.y, b.x, b.y));
      const t = list[0];
      this.mark.setVisible(!!t); this.arrow.setVisible(false);
      if (!t) return;
      this.mark.setPosition(t.x, t.y - 66 + (o.low ? 0 : Math.sin(time / 250) * 4));
      if (!this.cameras.main.worldView.contains(t.x, t.y)) {
        const angle = Phaser.Math.Angle.Between(hero.x, hero.y, t.x, t.y);
        this.arrow.setVisible(true).setPosition(hero.x + Math.cos(angle) * 70, hero.y + Math.sin(angle) * 70).setRotation(angle);
      }
    }
  }

  const game = new Phaser.Game({
    type: Phaser.AUTO, parent, width: 960, height: 540, backgroundColor: "#0f2a3a", banner: false, audio: { noAudio: true },
    fps: { limit: 30 }, scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    physics: { default: "arcade" }, scene: Scene,
  });
  return {
    setTargets(ids, hide) { targets = ids; hidden = hide; if (scene?.hero) scene.apply(); },
    setPaused(p) {
      paused = p; held.clear();
      if (scene?.hero) { scene.goal = null; scene.input.keyboard!.resetKeys(); }
    },
    press(dir, down) { down ? held.add(dir) : held.delete(dir); },
    position: () => scene?.hero ? { x: Math.round(scene.hero.x), y: Math.round(scene.hero.y) } : o.start,
    destroy: () => game.destroy(true),
  };
}
