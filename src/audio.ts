export const SOUND_KEYS = {
  launch: "sfx-launch",
  impact: "sfx-impact",
  destroy: "sfx-destroy",
} as const;

export function loadAudio(scene: Phaser.Scene): void {
  scene.load.audio(SOUND_KEYS.launch, "audio/launch.wav");
  scene.load.audio(SOUND_KEYS.impact, "audio/impact.wav");
  scene.load.audio(SOUND_KEYS.destroy, "audio/destroy.wav");
}
