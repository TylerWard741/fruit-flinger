import Phaser from "phaser";
import { WORLD_WIDTH, WORLD_HEIGHT } from "../config";
import { DEFAULT_CHAPTER_ID, getChapter } from "../levels/chapters";
import { isLevelCompleted, isLevelUnlocked } from "../progress";

export class LevelSelectScene extends Phaser.Scene {
  private chapterId: string = DEFAULT_CHAPTER_ID;

  constructor() {
    super("levelSelect");
  }

  init(data?: { chapterId?: string }): void {
    this.chapterId = data?.chapterId ?? DEFAULT_CHAPTER_ID;
  }

  create(): void {
    const chapter = getChapter(this.chapterId);
    this.cameras.main.setBackgroundColor("#9fd3f0");

    this.add
      .text(WORLD_WIDTH / 2, 70, chapter.title, {
        fontFamily: "sans-serif",
        fontSize: "40px",
        color: "#102030",
      })
      .setOrigin(0.5);

    // A single row sized for a handful of levels would overflow WORLD_WIDTH once a chapter grows
    // past ~7 tiles, pushing later levels off-screen — wrap into a grid instead, capped at
    // maxPerRow per row, so the layout scales with however many levels the chapter ends up with.
    const tileSize = 140;
    const gap = 30;
    const maxPerRow = 5;
    const perRow = Math.min(maxPerRow, chapter.levelIds.length);
    const rows = Math.ceil(chapter.levelIds.length / perRow);
    const rowWidth = perRow * tileSize + (perRow - 1) * gap;
    const startX = WORLD_WIDTH / 2 - rowWidth / 2 + tileSize / 2;
    const startY = WORLD_HEIGHT / 2 - ((rows - 1) * (tileSize + gap)) / 2;

    chapter.levelIds.forEach((levelId, i) => {
      const col = i % perRow;
      const row = Math.floor(i / perRow);
      const x = startX + col * (tileSize + gap);
      const y = startY + row * (tileSize + gap);
      const completed = isLevelCompleted(levelId);
      const unlocked = completed || isLevelUnlocked(chapter.levelIds, levelId);

      const fillColor = completed ? 0x3fa045 : unlocked ? 0xf4d13f : 0x8a8f96;
      const tile = this.add.rectangle(x, y, tileSize, tileSize, fillColor).setStrokeStyle(4, 0x102030);

      const label = completed ? "Done" : unlocked ? `Level ${i + 1}` : "Locked";
      this.add
        .text(x, y, label, { fontFamily: "sans-serif", fontSize: "22px", color: "#102030" })
        .setOrigin(0.5);

      if (unlocked) {
        tile.setInteractive({ useHandCursor: true });
        tile.on("pointerdown", () => {
          this.scene.start("game", { levelId, chapterId: this.chapterId });
        });
      }
    });
  }
}
