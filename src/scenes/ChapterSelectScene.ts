import Phaser from "phaser";
import { WORLD_WIDTH, WORLD_HEIGHT } from "../config";
import { CHAPTERS } from "../levels/chapters";
import { isChapterUnlocked } from "../progress";
import { ART_KEYS, loadArt } from "../art";

export class ChapterSelectScene extends Phaser.Scene {
  constructor() {
    super("chapterSelect");
  }

  preload(): void {
    loadArt(this);
  }

  create(): void {
    this.add.image(0, 0, ART_KEYS.sky).setOrigin(0, 0).setDepth(-10);

    this.add
      .text(WORLD_WIDTH / 2, 70, "Fruit Flinger", {
        fontFamily: "sans-serif",
        fontSize: "40px",
        color: "#102030",
      })
      .setOrigin(0.5);

    const tileWidth = 260;
    const tileHeight = 160;
    const gap = 30;
    const rowWidth = CHAPTERS.length * tileWidth + (CHAPTERS.length - 1) * gap;
    const startX = WORLD_WIDTH / 2 - rowWidth / 2 + tileWidth / 2;
    const y = WORLD_HEIGHT / 2;

    CHAPTERS.forEach((chapter, i) => {
      const x = startX + i * (tileWidth + gap);
      const unlocked = isChapterUnlocked(CHAPTERS, chapter.id);

      const fillColor = unlocked ? 0xf4d13f : 0x8a8f96;
      const tile = this.add.rectangle(x, y, tileWidth, tileHeight, fillColor).setStrokeStyle(4, 0x102030);

      const label = unlocked ? chapter.title : "Locked";
      this.add
        .text(x, y, label, {
          fontFamily: "sans-serif",
          fontSize: "22px",
          color: "#102030",
          align: "center",
          wordWrap: { width: tileWidth - 20 },
        })
        .setOrigin(0.5);

      if (unlocked) {
        tile.setInteractive({ useHandCursor: true });
        tile.on("pointerdown", () => {
          this.scene.start("levelSelect", { chapterId: chapter.id });
        });
      }
    });
  }
}
