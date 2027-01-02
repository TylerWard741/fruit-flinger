import Phaser from "phaser";
import {
  WORLD_WIDTH,
  WORLD_HEIGHT,
  GROUND_HEIGHT,
  SLING_ANCHOR,
  MAX_PULL_DISTANCE,
  LAUNCH_POWER,
  FRUIT_CONFIG,
} from "../config";
import { DEFAULT_LEVEL_ID, getLevel } from "../levels";
import type { FruitType, LevelData } from "../levels/types";
import { MATERIALS, getEffectiveness, type MaterialId } from "../levels/materials";
import { SHAPES } from "../levels/shapes";
import { CHARACTERS, DEFEAT_TIERS, getCharacterEffectiveness, type CharacterId } from "../levels/characters";
import { ABILITY_PIECE_RADIUS, getAbilityPieces, type PieceAbilityId } from "../abilities";
import { simulateTrajectory } from "../trajectory";
import { SOUND_KEYS, loadAudio } from "../audio";
import {
  ART_KEYS,
  loadArt,
  materialShapeArtKey,
  FRUIT_SPLAT_COLOR,
  MATERIAL_SHARD_COLOR,
  CHARACTER_SHARD_COLOR,
} from "../art";
import { DEFAULT_CHAPTER_ID } from "../levels/chapters";
import { computeStars, formatStars } from "../levels/stars";
import { recordLevelResult } from "../progress";

type MatterImage = Phaser.Physics.Matter.Image;

const FORK_LEFT = { x: SLING_ANCHOR.x - 14, y: SLING_ANCHOR.y - 95 };
const FORK_RIGHT = { x: SLING_ANCHOR.x + 14, y: SLING_ANCHOR.y - 95 };

// A collision below this speed is a gentle settling contact, not a "meaningful" impact worth a sound.
const IMPACT_SOUND_SPEED_THRESHOLD = 3;
// A single real-world impact often produces more than one collisionstart pair/event in the same
// physics step (multiple contact points, or the fruit touching two things at once) — this collapses
// those into one sound instead of an overlapping flood, without suppressing genuinely separate hits.
const IMPACT_SOUND_COOLDOWN_MS = 80;
// Same reasoning as IMPACT_SOUND_COOLDOWN_MS, applied to boss hit-counting: without this, one hard
// hit producing multiple same-step collision events would decrement a boss's hitsRemaining more than
// once per real impact.
const BOSS_HIT_COOLDOWN_MS = 100;
// A hanging obstacle's rope length/stiffness (Story #39). High but not 1.0: stiff enough that the
// rope doesn't visibly stretch under its own weight, loose enough that a hit still reads as a swing
// rather than an instant snap-back to rest.
const HANGING_ROPE_LENGTH = 80;
const HANGING_ROPE_STIFFNESS = 0.9;

export class GameScene extends Phaser.Scene {
  private levelId: string = DEFAULT_LEVEL_ID;
  private chapterId: string = DEFAULT_CHAPTER_ID;
  private levelData!: LevelData;
  private fruitIndex = 0;
  private fruitsLeft = 0;
  private targetsRemaining = 0;
  private guardRemaining = 0;
  private activeFruit: MatterImage | null = null;
  private activeFruitRadius = 0;
  private activeFruitFrictionAir = 0;
  private inFlightFruits: MatterImage[] = [];
  private inFlightFruitType: FruitType | null = null;
  private abilityUsedThisFlight = false;
  private isDragging = false;
  private launchedAt = 0;
  private nextSpawnAt = 0;
  private bandBack!: Phaser.GameObjects.Graphics;
  private bandFront!: Phaser.GameObjects.Graphics;
  private trajectoryGraphics!: Phaser.GameObjects.Graphics;
  private hud!: Phaser.GameObjects.Text;
  private banner!: Phaser.GameObjects.Text;
  private gameOver = false;
  private won = false;
  private lastImpactSoundAt = 0;

  constructor() {
    super("game");
  }

  init(data?: { levelId?: string; chapterId?: string }): void {
    if (data?.levelId) {
      this.levelId = data.levelId;
    }
    if (data?.chapterId) {
      this.chapterId = data.chapterId;
    }
  }

  preload(): void {
    loadAudio(this);
    loadArt(this);
  }

  create(): void {
    this.levelData = getLevel(this.levelId);
    this.fruitIndex = 0;
    this.fruitsLeft = this.levelData.fruitSequence.length;
    this.targetsRemaining = 0;
    this.guardRemaining = 0;
    this.activeFruit = null;
    this.activeFruitRadius = 0;
    this.activeFruitFrictionAir = 0;
    this.inFlightFruits = [];
    this.inFlightFruitType = null;
    this.abilityUsedThisFlight = false;
    this.isDragging = false;
    this.launchedAt = 0;
    this.nextSpawnAt = 0;
    this.gameOver = false;
    this.won = false;
    this.lastImpactSoundAt = 0;

    this.matter.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT + 200);

    this.add.image(0, 0, ART_KEYS.sky).setOrigin(0, 0).setDepth(-10);
    this.add.image(0, WORLD_HEIGHT - GROUND_HEIGHT, ART_KEYS.ground).setOrigin(0, 0);
    this.matter.add.rectangle(WORLD_WIDTH / 2, WORLD_HEIGHT - GROUND_HEIGHT / 2, WORLD_WIDTH, GROUND_HEIGHT, {
      isStatic: true,
      friction: 0.8,
    });

    this.add.image(FORK_LEFT.x, FORK_LEFT.y + 110, ART_KEYS.slingPost).setOrigin(0.5, 1).setDepth(5).setDisplaySize(18, 220);
    this.add.image(FORK_RIGHT.x, FORK_RIGHT.y + 110, ART_KEYS.slingPost).setOrigin(0.5, 1).setDepth(15).setDisplaySize(18, 220);

    this.bandBack = this.add.graphics().setDepth(4);
    this.bandFront = this.add.graphics().setDepth(16);
    this.trajectoryGraphics = this.add.graphics().setDepth(3);

    this.buildObstacles();
    this.buildTargets();
    this.spawnFruit();

    this.hud = this.add
      .text(20, 16, "", { fontFamily: "sans-serif", fontSize: "22px", color: "#102030" })
      .setDepth(50);
    this.updateHud();

    this.banner = this.add
      .text(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, "", {
        fontFamily: "sans-serif",
        fontSize: "48px",
        color: "#ffffff",
        backgroundColor: "#00000088",
        padding: { x: 24, y: 16 },
        align: "center",
      })
      .setOrigin(0.5)
      .setDepth(100)
      .setVisible(false);

    this.input.on("pointerdown", this.onPointerDown, this);
    this.input.on("pointermove", this.onPointerMove, this);
    this.input.on("pointerup", this.onPointerUp, this);

    this.matter.world.on("collisionstart", this.onCollisionStart, this);
  }

  private buildObstacles(): void {
    for (const spec of this.levelData.obstacles) {
      const shape = SHAPES[spec.shape];
      const textureKey = materialShapeArtKey(spec.materialId, spec.shape);
      const material = MATERIALS[spec.materialId];
      const img = this.matter.add.image(spec.x, spec.y, textureKey, undefined, {
        friction: material.friction ?? 0.6,
        frictionAir: 0.01,
        restitution: material.restitution ?? 0.05,
      }) as MatterImage;
      // The texture is loaded oversampled for display crispness (see src/art.ts), so the body's
      // shape must be set explicitly from the real logical shape size rather than left to default
      // to the (now much larger) texture frame — otherwise the obstacle's hitbox would silently
      // triple in size along with the oversample factor.
      img.setRectangle(shape.width, shape.height);
      // setRectangle() replaces the Matter body entirely, silently resetting friction/restitution to
      // Matter's own library defaults (0.1 / 0) rather than preserving what the constructor options
      // above set — discovered while adding per-material physics for Story #35, but it silently
      // affected every material since Story #4 added setRectangle. Re-apply explicitly afterward.
      img.setFriction(material.friction ?? 0.6, 0.01);
      img.setBounce(material.restitution ?? 0.05);
      img.setDisplaySize(shape.width, shape.height);
      img.setData("materialId", spec.materialId);
      img.setData("isTarget", spec.isTarget);
      if (spec.isTarget) {
        this.targetsRemaining += 1;
      }
      if (spec.isGuard) {
        img.setData("isGuard", true);
        this.guardRemaining += 1;
      }
      if (spec.isHanging) {
        // Suspends the obstacle from a fixed point above its spawn position instead of letting it
        // rest on the ground — see docs/specs/018-obstacle-structural-variety-market-tropical.md.
        const constraint = this.matter.add.worldConstraint(
          img.body as MatterJS.BodyType,
          HANGING_ROPE_LENGTH,
          HANGING_ROPE_STIFFNESS,
          { pointA: { x: spec.x, y: spec.y - HANGING_ROPE_LENGTH } },
        );
        img.setData("hangConstraint", constraint);
      }
    }
  }

  private buildTargets(): void {
    for (const spec of this.levelData.targets) {
      const character = CHARACTERS[spec.characterId];
      const img = this.matter.add.image(spec.x, spec.y, character.textureKey, undefined, {
        friction: 0.6,
        frictionAir: 0.01,
        restitution: 0.05,
        circleRadius: character.radius,
      }) as MatterImage;
      img.setCircle(character.radius);
      // setCircle() replaces the Matter body entirely, silently resetting friction/restitution to
      // Matter's own library defaults — same bug as buildObstacles()'s setRectangle() above. Re-apply.
      img.setFriction(0.6, 0.01);
      img.setBounce(0.05);
      img.setDisplaySize(character.radius * 2, character.radius * 2);
      img.setData("characterId", spec.characterId);
      img.setData("isTarget", true);
      if (spec.isBoss) {
        img.setData("isBoss", true);
        img.setData("hitsRemaining", character.hitsToDefeat ?? 1);
      }
      this.targetsRemaining += 1;
    }
  }

  private spawnFruit(): void {
    const fruitType = this.levelData.fruitSequence[this.fruitIndex];
    this.fruitIndex += 1;
    const config = FRUIT_CONFIG[fruitType];

    const fruit = this.matter.add.image(SLING_ANCHOR.x, SLING_ANCHOR.y, config.textureKey, undefined, {
      friction: config.friction,
      frictionAir: config.frictionAir,
      restitution: config.restitution,
      density: config.density,
      circleRadius: config.radius,
    }) as MatterImage;
    fruit.setCircle(config.radius);
    // setCircle() replaces the Matter body entirely, silently resetting friction/frictionAir/
    // restitution/density to Matter's own library defaults (frictionAir 0.01 for every fruit
    // regardless of its configured value) — same bug as buildObstacles()'s setRectangle() above,
    // but never patched here. This is why the trajectory preview (which uses each fruit's real
    // configured frictionAir) could diverge from actual flight: the real body was never using that
    // value. Re-apply explicitly.
    fruit.setFriction(config.friction, config.frictionAir);
    fruit.setBounce(config.restitution);
    fruit.setDensity(config.density);
    fruit.setDisplaySize(config.radius * 2, config.radius * 2);
    fruit.setData("fruitType", fruitType);
    fruit.setStatic(true);
    fruit.setDepth(10);
    this.activeFruit = fruit;
    this.activeFruitRadius = config.radius;
    this.activeFruitFrictionAir = config.frictionAir;
    this.drawBands(SLING_ANCHOR.x, SLING_ANCHOR.y);
  }

  // Two-tone stroke (a wide base band + a thinner, brighter highlight stripe) instead of a single
  // flat line, for a slightly less flat look — the band stays Graphics-drawn rather than an image
  // asset since it's reshaped every frame to an arbitrary length/angle as the player drags (see
  // docs/specs/012-painterly-art-pass.md's Out-of-scope note).
  private drawBands(fx: number, fy: number): void {
    this.bandBack.clear();
    this.bandBack.lineStyle(8, 0x4a2d16, 1);
    this.bandBack.lineBetween(FORK_LEFT.x, FORK_LEFT.y, fx, fy);
    this.bandBack.lineStyle(3, 0x7a5232, 0.8);
    this.bandBack.lineBetween(FORK_LEFT.x, FORK_LEFT.y, fx, fy);

    this.bandFront.clear();
    this.bandFront.lineStyle(8, 0x5c3a1e, 1);
    this.bandFront.lineBetween(FORK_RIGHT.x, FORK_RIGHT.y, fx, fy);
    this.bandFront.lineStyle(3, 0x8a6240, 0.8);
    this.bandFront.lineBetween(FORK_RIGHT.x, FORK_RIGHT.y, fx, fy);
  }

  private clearBands(): void {
    this.bandBack.clear();
    this.bandFront.clear();
  }

  private onPointerDown(pointer: Phaser.Input.Pointer): void {
    if (this.gameOver) return;
    if (this.activeFruit) {
      const dist = Phaser.Math.Distance.Between(pointer.worldX, pointer.worldY, this.activeFruit.x, this.activeFruit.y);
      if (dist <= this.activeFruitRadius * 2.2) {
        this.isDragging = true;
      }
      return;
    }
    this.triggerAbility();
  }

  // Tap anywhere on screen (not just on the fruit itself — it may be moving fast) while exactly
  // one in-flight body exists and that flight's fruit has an ability that hasn't fired yet.
  private triggerAbility(): void {
    if (this.abilityUsedThisFlight || this.inFlightFruits.length !== 1 || !this.inFlightFruitType) return;
    const config = FRUIT_CONFIG[this.inFlightFruitType];
    if (!config.ability) return;

    const original = this.inFlightFruits[0];
    // The 3 ability shapes (arm-for-later, instant stat boost, instant multi-piece split) don't share
    // meaningful structure beyond "consumes one tap" — see docs/specs/019-fruit-special-abilities-
    // spike-pierce-banana.md.
    switch (config.ability) {
      case "spikePierce":
        this.armSpikePierce(original);
        break;
      case "bounceBoost":
        this.triggerBounceBoost(original);
        break;
      case "segmentSplit":
      case "clusterBurst":
        this.triggerPieceSplit(original, config.ability);
        break;
    }
    this.abilityUsedThisFlight = true;
  }

  // Nothing visible happens yet -- there's nothing to stick to mid-air. The actual stick resolves in
  // onCollisionStart()/stickFruit() at the next qualifying hit.
  private armSpikePierce(fruit: MatterImage): void {
    fruit.setData("spikePierceArmed", true);
  }

  private triggerBounceBoost(fruit: MatterImage): void {
    const body = fruit.body as { velocity: { x: number; y: number } };
    const BOOST_FACTOR = 1.35;
    const UPWARD_KICK = -6;
    fruit.setVelocity(body.velocity.x * BOOST_FACTOR, body.velocity.y * BOOST_FACTOR + UPWARD_KICK);
    // Raises bounce for the remainder of this flight only -- banana's base restitution (0.6, already
    // the highest of any fruit) is untouched for every other flight.
    fruit.setBounce(0.9);
    this.spawnBurst(fruit.x, fruit.y, ART_KEYS.droplet, FRUIT_SPLAT_COLOR.banana, 4);
  }

  private triggerPieceSplit(original: MatterImage, ability: PieceAbilityId): void {
    const config = FRUIT_CONFIG[this.inFlightFruitType as FruitType];
    const body = original.body as { velocity: { x: number; y: number } };
    const speed = Math.hypot(body.velocity.x, body.velocity.y);
    const baseAngle = Math.atan2(body.velocity.y, body.velocity.x);
    const pieceRadius = ABILITY_PIECE_RADIUS[ability];

    const pieces = getAbilityPieces(ability).map((piece) => {
      const img = this.matter.add.image(original.x, original.y, config.textureKey, undefined, {
        friction: config.friction,
        frictionAir: config.frictionAir,
        restitution: config.restitution,
        density: config.density,
        circleRadius: pieceRadius,
      }) as MatterImage;
      img.setCircle(pieceRadius);
      // Same setCircle() reset bug as spawnFruit() -- re-apply.
      img.setFriction(config.friction, config.frictionAir);
      img.setBounce(config.restitution);
      img.setDensity(config.density);
      img.setDisplaySize(pieceRadius * 2, pieceRadius * 2);
      img.setData("fruitType", this.inFlightFruitType);
      img.setDepth(20);
      const angle = baseAngle + piece.angleOffset;
      const pieceSpeed = speed * piece.speedFactor;
      img.setVelocity(Math.cos(angle) * pieceSpeed, Math.sin(angle) * pieceSpeed);
      return img;
    });

    original.destroy();
    this.inFlightFruits = pieces;
  }

  // MAX_PULL_DISTANCE is tuned as a real on-screen (CSS pixel) drag distance. The game's
  // canvas is scaled by Phaser to fill whatever CSS size the browser window gives it, so a
  // fixed world-space threshold would make the same physical mouse/finger drag feel weaker on
  // a larger screen and stronger on a smaller one. Scaling it by the current display scale
  // keeps the pull feeling consistent regardless of window/monitor size.
  private maxPullWorld(): number {
    // displayScale is gameSize/displaySize (CSS px→world-unit factor): on a big/high-DPI
    // screen the canvas is upscaled, displayScale < 1, and each world unit spans more CSS
    // pixels — so the world-space threshold for "full pull" must shrink to match, not grow.
    return MAX_PULL_DISTANCE * (this.scale.displayScale.x || 1);
  }

  // Shared by the real launch (onPointerUp) and the drag-time preview (drawTrajectoryPreview), so
  // the preview can never drift from what a release would actually do. pullDist < 10 means "too
  // small a pull to count as a real shot" (matches onPointerUp's existing snap-back threshold).
  private computeLaunchVelocity(fruit: MatterImage): { vx: number; vy: number; pullDist: number } {
    const pullX = SLING_ANCHOR.x - fruit.x;
    const pullY = SLING_ANCHOR.y - fruit.y;
    const pullDist = Math.hypot(pullX, pullY);
    if (pullDist < 10) return { vx: 0, vy: 0, pullDist };

    const power = (pullDist / this.maxPullWorld()) * LAUNCH_POWER;
    return { vx: (pullX / pullDist) * power, vy: (pullY / pullDist) * power, pullDist };
  }

  private drawTrajectoryPreview(fruit: MatterImage): void {
    this.trajectoryGraphics.clear();
    const { vx, vy, pullDist } = this.computeLaunchVelocity(fruit);
    if (pullDist < 10) return;

    const points = simulateTrajectory(fruit.x, fruit.y, vx, vy, this.activeFruitFrictionAir, this.activeFruitRadius);
    this.trajectoryGraphics.fillStyle(0xffffff, 0.85);
    for (let i = 0; i < points.length; i += 3) {
      this.trajectoryGraphics.fillCircle(points[i].x, points[i].y, 4);
    }
  }

  private onPointerMove(pointer: Phaser.Input.Pointer): void {
    if (!this.isDragging || !this.activeFruit) return;

    const dx = Math.min(pointer.worldX, SLING_ANCHOR.x) - SLING_ANCHOR.x;
    const dy = pointer.worldY - SLING_ANCHOR.y;
    const dist = Math.min(Math.hypot(dx, dy), this.maxPullWorld());
    const angle = Math.atan2(dy, dx);
    const x = SLING_ANCHOR.x + Math.cos(angle) * dist;
    const y = SLING_ANCHOR.y + Math.sin(angle) * dist;

    this.activeFruit.setPosition(x, y);
    this.drawBands(x, y);
    this.drawTrajectoryPreview(this.activeFruit);
  }

  private onPointerUp(): void {
    if (this.gameOver) {
      if (this.won) {
        this.scene.start("levelSelect", { chapterId: this.chapterId });
      } else {
        this.scene.restart();
      }
      return;
    }
    if (!this.isDragging || !this.activeFruit) return;
    this.isDragging = false;

    const fruit = this.activeFruit;
    const { vx, vy, pullDist } = this.computeLaunchVelocity(fruit);

    if (pullDist < 10) {
      fruit.setPosition(SLING_ANCHOR.x, SLING_ANCHOR.y);
      this.drawBands(SLING_ANCHOR.x, SLING_ANCHOR.y);
      this.trajectoryGraphics.clear();
      return;
    }

    fruit.setStatic(false);
    fruit.setVelocity(vx, vy);
    fruit.setAngularVelocity(0.15);
    this.sound.play(SOUND_KEYS.launch, { volume: 0.5 });
    // Above the sling posts/bands (depth 15/16) so it's never briefly hidden behind the
    // front post right as it leaves the pouch — those depths only make sense while loaded.
    fruit.setDepth(20);

    this.launchedAt = this.time.now;
    this.clearBands();
    this.trajectoryGraphics.clear();
    this.inFlightFruits = [fruit];
    this.inFlightFruitType = fruit.getData("fruitType") as FruitType;
    this.abilityUsedThisFlight = false;
    this.activeFruit = null;
    this.fruitsLeft -= 1;
    this.updateHud();
  }

  private onCollisionStart(event: Phaser.Physics.Matter.Events.CollisionStartEvent): void {
    for (const pair of event.pairs) {
      const bodies = [pair.bodyA, pair.bodyB];
      for (const body of bodies) {
        const other = body === pair.bodyA ? pair.bodyB : pair.bodyA;
        const speed = body.speed ?? 0;
        const hitter = body.gameObject as MatterImage | undefined;
        const fruitType = hitter?.getData ? (hitter.getData("fruitType") as FruitType | undefined) : undefined;

        // Checked before the `target` guard below (which skips the plain static ground body, since
        // it has no game object) so a fruit-vs-ground hit still counts as an impact, not just
        // fruit-vs-obstacle/character.
        if (
          fruitType &&
          speed > IMPACT_SOUND_SPEED_THRESHOLD &&
          this.time.now - this.lastImpactSoundAt > IMPACT_SOUND_COOLDOWN_MS
        ) {
          this.sound.play(SOUND_KEYS.impact, { volume: 0.4 });
          this.lastImpactSoundAt = this.time.now;
        }

        const target = other.gameObject as MatterImage | undefined;
        if (!target) continue;

        const materialId = target.getData ? (target.getData("materialId") as MaterialId | undefined) : undefined;
        const characterId = target.getData ? (target.getData("characterId") as CharacterId | undefined) : undefined;

        // Independent of the destroy-threshold logic below: a Spike-Pierce hit sticks the fruit
        // whether or not the same hit also destroys what it hit — see
        // docs/specs/019-fruit-special-abilities-spike-pierce-banana.md.
        if (materialId || characterId) {
          const spikePierceArmed = hitter?.getData ? !!hitter.getData("spikePierceArmed") : false;
          if (spikePierceArmed && speed > IMPACT_SOUND_SPEED_THRESHOLD) {
            this.stickFruit(hitter as MatterImage, target);
          }
        }

        if (materialId) {
          const effectiveness = fruitType ? getEffectiveness(fruitType, materialId) : 1.0;
          if (speed * effectiveness > MATERIALS[materialId].destroySpeedThreshold) {
            this.destroyEntity(target);
          }
        } else if (characterId) {
          const isBoss = target.getData ? !!target.getData("isBoss") : false;
          // A boss ignores hits entirely while its level's guard structure still stands — see
          // docs/specs/017-chapter2-miniboss-mold-king.md.
          if (isBoss && this.guardRemaining > 0) continue;

          const tier = CHARACTERS[characterId].tier;
          const effectiveness = fruitType ? getCharacterEffectiveness(fruitType, tier) : 1.0;
          if (speed * effectiveness > DEFEAT_TIERS[tier].destroySpeedThreshold) {
            if (isBoss) {
              this.registerBossHit(target);
            } else {
              this.destroyEntity(target);
            }
          }
        }
      }
    }
  }

  // Shared by obstacle/character break (shard) and fruit splat (droplet) — only the texture, tint,
  // and piece count differ. Each piece flies out to a random offset, drifts down slightly, spins,
  // and fades out, then destroys itself.
  private spawnBurst(x: number, y: number, textureKey: string, tint: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const distance = Phaser.Math.FloatBetween(30, 70);
      const piece = this.add.image(x, y, textureKey).setTint(tint).setDepth(25);
      const size = Phaser.Math.FloatBetween(8, 16);
      piece.setDisplaySize(size, size);
      this.tweens.add({
        targets: piece,
        x: x + Math.cos(angle) * distance,
        y: y + Math.sin(angle) * distance + 20,
        alpha: 0,
        rotation: Phaser.Math.FloatBetween(-3, 3),
        duration: Phaser.Math.Between(350, 550),
        ease: "Cubic.easeOut",
        onComplete: () => piece.destroy(),
      });
    }
  }

  private destroyEntity(obstacle: MatterImage): void {
    if (!obstacle.active) return;
    // Set synchronously, not just via the burst's eventual obstacle.destroy() below: a single
    // hard hit can register more than one collision event in the same physics step (multiple
    // contact points), and without this, each would pass the obstacle.active guard above before
    // the burst's pieces finish, double-decrementing targetsRemaining.
    obstacle.setActive(false);
    const materialId = obstacle.getData ? (obstacle.getData("materialId") as MaterialId | undefined) : undefined;
    const characterId = obstacle.getData ? (obstacle.getData("characterId") as CharacterId | undefined) : undefined;
    const tint = materialId
      ? MATERIAL_SHARD_COLOR[materialId]
      : characterId
        ? CHARACTER_SHARD_COLOR[characterId]
        : 0xffffff;
    if (obstacle.getData("isTarget")) {
      this.targetsRemaining -= 1;
    }
    if (obstacle.getData("isGuard")) {
      this.guardRemaining -= 1;
    }
    const hangConstraint = obstacle.getData
      ? (obstacle.getData("hangConstraint") as MatterJS.ConstraintType | undefined)
      : undefined;
    if (hangConstraint) {
      // Matter does not prune a constraint when the body it references is removed from the world, so
      // without this it would keep applying forces to the now-orphaned body every physics step.
      this.matter.world.removeConstraint(hangConstraint);
    }
    this.sound.play(SOUND_KEYS.destroy, { volume: 0.5 });
    // The sprite itself is hidden immediately rather than faded — the shard burst below is meant to
    // read as "it broke into pieces", which a simultaneous shrink/fade of the original sprite would
    // undercut (see spec's Decision log).
    obstacle.setVisible(false);
    this.spawnBurst(obstacle.x, obstacle.y, ART_KEYS.shard, tint, 6);
    this.time.delayedCall(550, () => obstacle.destroy());
    this.updateHud();
    if (this.targetsRemaining <= 0) {
      const stars = computeStars(this.levelData, this.fruitIndex);
      recordLevelResult(this.levelId, stars);
      this.showBanner(`Level complete! ${formatStars(stars)}\nTap to continue`, true);
    }
  }

  // Spike Pierce's resolution: sticks the fruit where it hit instead of letting it bounce off. The
  // `stuck` guard makes this idempotent, since a now-static stuck fruit keeps generating collision
  // events with later fruit indefinitely.
  private stickFruit(fruit: MatterImage, target: MatterImage): void {
    if (fruit.getData("stuck")) return;
    fruit.setData("stuck", true);
    fruit.setVelocity(0, 0);
    fruit.setAngularVelocity(0);
    fruit.setStatic(true);
    // A small nudge toward the target's center so the fruit reads as embedded in its surface rather
    // than floating exactly at the original contact point.
    const angle = Phaser.Math.Angle.Between(fruit.x, fruit.y, target.x, target.y);
    fruit.setPosition(fruit.x + Math.cos(angle) * 6, fruit.y + Math.sin(angle) * 6);
    this.tweens.add({
      targets: fruit,
      scaleX: fruit.scaleX * 1.12,
      scaleY: fruit.scaleY * 1.12,
      duration: 80,
      yoyo: true,
      ease: "Quad.easeOut",
    });
    // Removed immediately rather than left for the normal settle-timer path: a static body's speed is
    // always 0, which would otherwise pass that check on the very next frame and destroy it with a
    // splat almost instantly — the opposite of "a visible stuck state."
    const idx = this.inFlightFruits.indexOf(fruit);
    if (idx !== -1) this.inFlightFruits.splice(idx, 1);
  }

  // A qualifying hit against an exposed boss: either it's the final hit (defeats it, same as any
  // regular target) or it counted but the boss survives — visible feedback (a brief scale-pulse) and
  // an audible one (the existing impact sound already played earlier in onCollisionStart) confirm it
  // registered without implying defeat.
  private registerBossHit(boss: MatterImage): void {
    if (!boss.active) return;
    const lastHitAt = (boss.getData("lastHitAt") as number | undefined) ?? 0;
    if (this.time.now - lastHitAt < BOSS_HIT_COOLDOWN_MS) return;
    boss.setData("lastHitAt", this.time.now);

    const hitsRemaining = (boss.getData("hitsRemaining") as number) - 1;
    if (hitsRemaining <= 0) {
      this.destroyEntity(boss);
      return;
    }
    boss.setData("hitsRemaining", hitsRemaining);
    this.tweens.add({
      targets: boss,
      scaleX: boss.scaleX * 0.85,
      scaleY: boss.scaleY * 0.85,
      duration: 90,
      yoyo: true,
      ease: "Quad.easeOut",
    });
  }

  private updateHud(): void {
    this.hud.setText(`Fruit left: ${this.fruitsLeft}   Targets: ${this.targetsRemaining}`);
  }

  private showBanner(text: string, won: boolean): void {
    if (this.gameOver) return;
    this.gameOver = true;
    this.won = won;
    this.banner.setText(text).setVisible(true);
  }

  update(): void {
    if (this.gameOver || this.isDragging) return;

    if (this.inFlightFruits.length > 0) {
      for (let i = this.inFlightFruits.length - 1; i >= 0; i--) {
        const fruit = this.inFlightFruits[i];
        const offBounds = fruit.x > WORLD_WIDTH + 100 || fruit.y > WORLD_HEIGHT + 300;
        const body = fruit.body as { speed?: number };
        const settled = this.time.now - this.launchedAt > 700 && (body.speed ?? 1) < 0.3;
        const timedOut = this.time.now - this.launchedAt > 3000;

        if (offBounds || settled || timedOut) {
          // Only a genuine settle (the fruit actually came to rest against something) gets a splat —
          // an off-bounds or timed-out removal didn't visibly impact anything, so a splat at its last
          // (possibly off-screen or mid-air) position would look like a rendering bug, not an effect.
          if (settled) {
            const fruitType = fruit.getData("fruitType") as FruitType | undefined;
            if (fruitType) {
              this.spawnBurst(fruit.x, fruit.y, ART_KEYS.droplet, FRUIT_SPLAT_COLOR[fruitType], 5);
            }
          }
          fruit.destroy();
          this.inFlightFruits.splice(i, 1);
        }
      }
      if (this.inFlightFruits.length === 0) {
        this.inFlightFruitType = null;
        this.nextSpawnAt = this.time.now + 350;
      }
      return;
    }

    if (this.activeFruit || this.targetsRemaining <= 0 || this.time.now < this.nextSpawnAt) return;

    if (this.fruitsLeft > 0) {
      this.spawnFruit();
    } else {
      this.showBanner("Out of fruit!\nTap to retry", false);
    }
  }
}
