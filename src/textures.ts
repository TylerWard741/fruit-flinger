import Phaser from "phaser";
import { FRUIT_CONFIG, WORLD_WIDTH, GROUND_HEIGHT } from "./config";
import { SHAPES } from "./levels/shapes";
import { textureKeyFor } from "./levels/materials";
import { CHARACTERS } from "./levels/characters";

// Draws a material's crate/plank pattern (border + a distinguishing motif) scaled to the given
// width/height, so the same visual identity (color, border, cross-hatch/crack lines) reads at both
// the square crate size and the long, short plank size.
function drawWood(g: Phaser.GameObjects.Graphics, w: number, h: number): void {
  g.fillStyle(0x8a5a32, 1);
  g.fillRect(0, 0, w, h);
  g.lineStyle(4, 0x5c3a1e, 1);
  g.strokeRect(2, 2, w - 4, h - 4);
  g.lineBetween(0, 0, w, h);
  g.lineBetween(w, 0, 0, h);
}

function drawTerracotta(g: Phaser.GameObjects.Graphics, w: number, h: number): void {
  g.fillStyle(0xc96a3a, 1);
  g.fillRect(0, 0, w, h);
  g.lineStyle(3, 0x8f4524, 1);
  g.strokeRect(2, 2, w - 4, h - 4);
  g.lineStyle(2, 0x8f4524, 0.6);
  g.lineBetween(0, h / 2, w, h / 2);
  g.lineBetween(w / 2, 0, w / 2, h);
}

function drawStone(g: Phaser.GameObjects.Graphics, w: number, h: number): void {
  g.fillStyle(0x8a8f96, 1);
  g.fillRect(0, 0, w, h);
  g.lineStyle(4, 0x5a5e63, 1);
  g.strokeRect(2, 2, w - 4, h - 4);
  g.lineStyle(2, 0x5a5e63, 0.8);
  g.lineBetween(w * 0.15, h * 0.78, w * 0.44, h * 0.3);
  g.lineBetween(w * 0.44, h * 0.3, w * 0.72, h * 0.68);
  g.lineBetween(w * 0.72, h * 0.68, w * 0.91, h * 0.2);
}

// Simple black dot eyes on a round body, shared by all 4 characters so each only needs to vary
// body color/shell motif to still read distinctly from the plain-circle fruit (no eyes/face) and
// the square/rect crate-and-plank obstacles.
function drawEyes(g: Phaser.GameObjects.Graphics, r: number): void {
  g.fillStyle(0x1a1a1a, 1);
  g.fillCircle(r - r * 0.35, r - r * 0.5, r * 0.12);
  g.fillCircle(r + r * 0.35, r - r * 0.5, r * 0.12);
}

function drawAphid(g: Phaser.GameObjects.Graphics, r: number): void {
  g.fillStyle(0x9ccb4a, 1);
  g.fillCircle(r, r, r);
  g.lineStyle(2, 0x5a7a22, 1);
  g.lineBetween(r - r * 0.3, r - r * 0.8, r - r * 0.55, r - r * 1.15);
  g.lineBetween(r + r * 0.3, r - r * 0.8, r + r * 0.55, r - r * 1.15);
  drawEyes(g, r);
}

function drawLocust(g: Phaser.GameObjects.Graphics, r: number): void {
  g.fillStyle(0x6b8e3f, 1);
  g.fillEllipse(r, r, r * 1.9, r * 1.5);
  g.lineStyle(2, 0x44591f, 0.8);
  g.lineBetween(r - r * 0.6, r, r + r * 0.6, r);
  drawEyes(g, r);
}

function drawBeetle(g: Phaser.GameObjects.Graphics, r: number): void {
  g.fillStyle(0x2b2318, 1);
  g.fillCircle(r, r, r);
  g.lineStyle(2.5, 0x14110b, 1);
  g.lineBetween(r, r - r * 0.85, r, r + r * 0.85);
  g.fillStyle(0x4a3f2a, 0.6);
  g.fillCircle(r - r * 0.35, r - r * 0.4, r * 0.25);
  drawEyes(g, r);
}

function drawSnail(g: Phaser.GameObjects.Graphics, r: number): void {
  g.fillStyle(0x8a6a3d, 1);
  g.fillCircle(r, r, r);
  const shellColors = [0xc9a35f, 0xa8814a, 0x8a6a3d];
  for (let i = 0; i < shellColors.length; i++) {
    const ringR = r * (0.7 - i * 0.22);
    g.lineStyle(3, shellColors[i], 1);
    g.strokeCircle(r, r, ringR);
  }
  g.lineStyle(2, 0x5a4428, 1);
  g.lineBetween(r - r * 0.25, r - r * 0.85, r - r * 0.25, r - r * 1.1);
  g.lineBetween(r + r * 0.25, r - r * 0.85, r + r * 0.25, r - r * 1.1);
}

export function generateTextures(scene: Phaser.Scene): void {
  const g = scene.add.graphics();

  g.fillStyle(0x4a7c3c, 1);
  g.fillRect(0, 0, WORLD_WIDTH, GROUND_HEIGHT);
  g.fillStyle(0x6fae52, 1);
  g.fillRect(0, 0, WORLD_WIDTH, 14);
  g.generateTexture("ground", WORLD_WIDTH, GROUND_HEIGHT);
  g.clear();

  const materials: Array<{ id: "wood" | "terracotta" | "stone"; draw: typeof drawWood }> = [
    { id: "wood", draw: drawWood },
    { id: "terracotta", draw: drawTerracotta },
    { id: "stone", draw: drawStone },
  ];
  for (const { id, draw } of materials) {
    for (const shape of [SHAPES.crate, SHAPES.plank]) {
      draw(g, shape.width, shape.height);
      g.generateTexture(textureKeyFor(id, shape.id), shape.width, shape.height);
      g.clear();
    }
  }

  const characterDraws: Record<string, (g: Phaser.GameObjects.Graphics, r: number) => void> = {
    aphid: drawAphid,
    locust: drawLocust,
    beetle: drawBeetle,
    snail: drawSnail,
  };
  for (const character of Object.values(CHARACTERS)) {
    characterDraws[character.id](g, character.radius);
    g.generateTexture(character.textureKey, character.radius * 2, character.radius * 2);
    g.clear();
  }

  const wr = FRUIT_CONFIG.watermelon.radius;
  g.fillStyle(0x2f7d32, 1);
  g.fillCircle(wr, wr, wr);
  g.fillStyle(0x3fa045, 1);
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    g.fillRect(wr - 3 + Math.cos(angle) * wr * 0.6, wr - 3 + Math.sin(angle) * wr * 0.6, 6, 6);
  }
  g.fillStyle(0xffffff, 0.35);
  g.fillCircle(wr - wr * 0.4, wr - wr * 0.4, wr * 0.3);
  g.generateTexture("watermelon", wr * 2, wr * 2);
  g.clear();

  const lr = FRUIT_CONFIG.lemon.radius;
  g.fillStyle(0xf4d13f, 1);
  g.fillCircle(lr, lr, lr);
  g.fillStyle(0xfbe98a, 1);
  g.fillCircle(lr - lr * 0.3, lr - lr * 0.3, lr * 0.35);
  g.fillStyle(0xc9a227, 1);
  g.fillCircle(lr, lr * 0.25, lr * 0.15);
  g.generateTexture("lemon", lr * 2, lr * 2);
  g.clear();

  const sr = FRUIT_CONFIG.strawberry.radius;
  g.fillStyle(0xe5394b, 1);
  g.fillCircle(sr, sr, sr);
  g.fillStyle(0xf6c445, 1);
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2;
    g.fillCircle(sr + Math.cos(angle) * sr * 0.55, sr + Math.sin(angle) * sr * 0.55, 1.4);
  }
  g.fillStyle(0x3fa045, 1);
  g.fillTriangle(sr - sr * 0.5, sr - sr * 0.7, sr + sr * 0.5, sr - sr * 0.7, sr, sr - sr * 1.15);
  g.generateTexture("strawberry", sr * 2, sr * 2);
  g.clear();

  const orangeR = FRUIT_CONFIG.orange.radius;
  g.fillStyle(0xf39c12, 1);
  g.fillCircle(orangeR, orangeR, orangeR);
  g.lineStyle(1.5, 0xd98610, 0.6);
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    g.lineBetween(orangeR, orangeR, orangeR + Math.cos(angle) * orangeR, orangeR + Math.sin(angle) * orangeR);
  }
  g.fillStyle(0xb5730c, 1);
  g.fillCircle(orangeR, orangeR * 0.3, orangeR * 0.12);
  g.generateTexture("orange", orangeR * 2, orangeR * 2);
  g.clear();

  const br = FRUIT_CONFIG.blueberry.radius;
  g.fillStyle(0x3b4a9c, 1);
  g.fillCircle(br, br, br);
  g.fillStyle(0x6b78c9, 1);
  g.fillCircle(br - br * 0.3, br - br * 0.3, br * 0.4);
  g.fillStyle(0x263166, 1);
  g.fillCircle(br, br * 0.25, br * 0.18);
  g.generateTexture("blueberry", br * 2, br * 2);
  g.clear();

  g.fillStyle(0x6b4226, 1);
  g.fillRoundedRect(0, 0, 18, 220, 6);
  g.generateTexture("slingPost", 18, 220);
  g.clear();

  g.destroy();
}
