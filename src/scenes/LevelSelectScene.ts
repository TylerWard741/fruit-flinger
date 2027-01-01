import Phaser from "phaser";
import { WORLD_WIDTH, WORLD_HEIGHT, FRUIT_CONFIG } from "../config";
import { DEFAULT_CHAPTER_ID, getChapter } from "../levels/chapters";
import { formatStars } from "../levels/stars";
import { getLevelStars, isLevelCompleted, isLevelUnlocked } from "../progress";
import { getRosterOrder, isFruitUnlocked } from "../roster";
import { ART_KEYS, loadArt } from "../art";

export class LevelSelectScene extends Phaser.Scene {
  private chapterId: string = DEFAULT_CHAPTER_ID;

  constructor() {
    super("levelSelect");
  }

  init(data?: { chapterId?: string }): void {
    this.chapterId = data?.chapterId ?? DEFAULT_CHAPTER_ID;
  }

  preload(): void {
    loadArt(this);
  }

  create(): void {
    const chapter = getChapter(this.chapterId);
    this.add.image(0, 0, ART_KEYS.sky).setOrigin(0, 0).setDepth(-10);

    this.add
      .text(WORLD_WIDTH / 2, 70, chapter.title, {
        fontFamily: "sans-serif",
        fontSize: "40px",
        color: "#102030",
      })
      .setOrigin(0.5);

    this.add
      .text(24, 24, "< Chapters", {
        fontFamily: "sans-serif",
        fontSize: "20px",
        color: "#102030",
      })
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => this.scene.start("chapterSelect"));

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

      const label = completed ? formatStars(getLevelStars(levelId)) : unlocked ? `Level ${i + 1}` : "Locked";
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

    this.renderRoster();
  }

  private renderRoster(): void {
    const roster = getRosterOrder();
    const spacing = 90;
    const rosterY = WORLD_HEIGHT - 60;
    const startX = WORLD_WIDTH / 2 - ((roster.length - 1) * spacing) / 2;

    this.add
      .text(WORLD_WIDTH / 2, rosterY - 45, "Roster", {
        fontFamily: "sans-serif",
        fontSize: "18px",
        color: "#102030",
      })
      .setOrigin(0.5);

    roster.forEach((fruit, i) => {
      const x = startX + i * spacing;
      const config = FRUIT_CONFIG[fruit];
      if (isFruitUnlocked(fruit)) {
        this.add.image(x, rosterY, config.textureKey).setDisplaySize(config.radius * 2, config.radius * 2);
      } else {
        this.add.circle(x, rosterY, config.radius, 0x8a8f96).setStrokeStyle(2, 0x102030);
      }
    });
  }
}
