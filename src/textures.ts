import Phaser from "phaser";
import { WATERMELON_RADIUS, WORLD_WIDTH, GROUND_HEIGHT } from "./config";

export function generateTextures(scene: Phaser.Scene): void {
  const g = scene.add.graphics();

  g.fillStyle(0x4a7c3c, 1);
  g.fillRect(0, 0, WORLD_WIDTH, GROUND_HEIGHT);
  g.fillStyle(0x6fae52, 1);
  g.fillRect(0, 0, WORLD_WIDTH, 14);
  g.generateTexture("ground", WORLD_WIDTH, GROUND_HEIGHT);
  g.clear();

  const crateSize = 64;
  g.fillStyle(0x8a5a32, 1);
  g.fillRect(0, 0, crateSize, crateSize);
  g.lineStyle(4, 0x5c3a1e, 1);
  g.strokeRect(2, 2, crateSize - 4, crateSize - 4);
  g.lineBetween(0, 0, crateSize, crateSize);
  g.lineBetween(crateSize, 0, 0, crateSize);
  g.generateTexture("crate", crateSize, crateSize);
  g.clear();

  const r = WATERMELON_RADIUS;
  g.fillStyle(0x2f7d32, 1);
  g.fillCircle(r, r, r);
  g.fillStyle(0x3fa045, 1);
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    g.fillRect(r - 3 + Math.cos(angle) * r * 0.6, r - 3 + Math.sin(angle) * r * 0.6, 6, 6);
  }
  g.fillStyle(0xffffff, 0.35);
  g.fillCircle(r - r * 0.4, r - r * 0.4, r * 0.3);
  g.generateTexture("watermelon", r * 2, r * 2);
  g.clear();

  g.fillStyle(0x6b4226, 1);
  g.fillRoundedRect(0, 0, 18, 220, 6);
  g.generateTexture("slingPost", 18, 220);
  g.clear();

  g.destroy();
}
