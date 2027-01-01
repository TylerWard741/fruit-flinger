import "./style.css";
import Phaser from "phaser";
import { WORLD_WIDTH, WORLD_HEIGHT } from "./config";
import { GameScene } from "./scenes/GameScene";
import { LevelSelectScene } from "./scenes/LevelSelectScene";
import { ChapterSelectScene } from "./scenes/ChapterSelectScene";

new Phaser.Game({
  type: Phaser.AUTO,
  parent: "app",
  width: WORLD_WIDTH,
  height: WORLD_HEIGHT,
  backgroundColor: "#9fd3f0",
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: "matter",
    matter: {
      gravity: { x: 0, y: 1 },
      debug: false,
    },
  },
  scene: [ChapterSelectScene, LevelSelectScene, GameScene],
});
