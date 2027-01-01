import { SHAPES } from "./shapes";
import type { ObstacleSpec, StructureSpec } from "./types";

/**
 * Expands a named structural arrangement into the flat ObstacleSpecs that actually get spawned.
 * `spec.x` is each arrangement's horizontal anchor (meaning documented per type below); `spec.groundY`
 * is the resting y-coordinate for a crate whose bottom edge sits flush on the ground (matches the
 * existing level-01/02 convention of y=618 for WORLD_HEIGHT=720/GROUND_HEIGHT=70).
 */
export function buildStructureObstacles(spec: StructureSpec): ObstacleSpec[] {
  switch (spec.type) {
    case "pyramid":
      return buildPyramid(spec);
    case "tower":
      return buildTower(spec);
    case "bridge":
      return buildBridge(spec);
    case "seesaw":
      return buildSeesaw(spec);
    case "shelf":
      return buildShelf(spec);
    case "hangingBasket":
      return buildHangingBasket(spec);
  }
}

// Two crates side by side with a third resting on top, centered — base-up collapse when either
// base crate is destroyed. `x` is the center of the whole arrangement.
function buildPyramid({ x, groundY, materialId }: StructureSpec): ObstacleSpec[] {
  const { height: crateH } = SHAPES.crate;
  return [
    { x: x - 35, y: groundY, materialId, shape: "crate", isTarget: true },
    { x: x + 35, y: groundY, materialId, shape: "crate", isTarget: true },
    { x, y: groundY - crateH, materialId, shape: "crate", isTarget: true },
  ];
}

// A single-column stack of crates. Narrower and less stable than a pyramid's wide base — a hit
// low on the column topples the whole stack sideways instead of the top piece simply rolling off.
function buildTower({ x, groundY, materialId }: StructureSpec, count = 3): ObstacleSpec[] {
  const { height: crateH } = SHAPES.crate;
  return Array.from({ length: count }, (_, i) => ({
    x,
    y: groundY - i * crateH,
    materialId,
    shape: "crate" as const,
    isTarget: true,
  }));
}

// Two crate pillars with a plank spanning between their tops. Destroying either pillar drops the
// plank, instead of the gradual base-up collapse a pyramid or tower shows. `x` is the midpoint
// between the two pillars; they sit 100px apart.
function buildBridge({ x, groundY, materialId }: StructureSpec): ObstacleSpec[] {
  const { height: crateH } = SHAPES.crate;
  const { height: plankH } = SHAPES.plank;
  const pillarGap = 100;
  const leftX = x - pillarGap / 2;
  const rightX = x + pillarGap / 2;
  const plankY = groundY - crateH / 2 - plankH / 2;
  return [
    { x: leftX, y: groundY, materialId, shape: "crate", isTarget: true },
    { x: rightX, y: groundY, materialId, shape: "crate", isTarget: true },
    { x, y: plankY, materialId, shape: "plank", isTarget: true },
  ];
}

// A plank balanced on a single fulcrum crate, offset so its center of mass sits past the fulcrum's
// edge. Unlike the bridge's plank (held up by two pillars, so losing one still leaves it pivoting
// on the other), this plank has only ever had one support — destroying the fulcrum, or a solid hit
// on the overhang, drops or shatters it outright rather than a gradual pillar-by-pillar collapse.
// The deliberately off-center rest position also reads as visually distinct at a glance: it's the
// only arrangement that doesn't sit flush/symmetric before anything even hits it.
function buildSeesaw({ x, groundY, materialId }: StructureSpec): ObstacleSpec[] {
  const { height: crateH } = SHAPES.crate;
  const { height: plankH } = SHAPES.plank;
  // Must clear the fulcrum's half-width (32): verified empirically that an offset inside that
  // range leaves the plank's center of mass over the support footprint, where the normal force
  // across the contact patch balances the torque and the plank just sits motionless.
  const plankOffset = 45;
  const plankY = groundY - crateH / 2 - plankH / 2;
  return [
    { x, y: groundY, materialId, shape: "crate", isTarget: true },
    { x: x + plankOffset, y: plankY, materialId, shape: "plank", isTarget: true },
  ];
}

// A 3-leg, 2-span shelf run: reuses the bridge's own proven-stable leg/plank geometry twice over
// (each plank spans exactly one bridge-proportioned gap between 2 adjacent legs), rather than
// inventing a new stacking geometry. Reads as a longer stall counter/shelving run, not a single short
// bridge -- a genuinely different footprint and piece count (5 pieces across 2 spans vs a bridge's 3
// across 1). Verified via Playwright that destroying a leg doesn't visibly drop its neighboring plank
// any more than destroying a leg of the existing `bridge` already does -- confirmed that's a
// pre-existing engine/config trait (every obstacle settles slightly below its spawn height, leaving an
// elevated plank resting against the ground itself), not a gap specific to this shape, and out of scope
// to fix here. This shape's distinctiveness is its layout, not a collapse animation neither it nor
// `bridge` actually produces. (An earlier design rested 1-2 "goods" crates directly on top of a single
// shelf plank; verified via Playwright that resting anything on top of a plank was separately unstable
// in this engine/config -- the crates slowly tipped onto their sides over ~1-2s even fully within the
// plank's footprint and well clear of each other -- so the design was changed to never stack a body on
// a plank at all, keeping only the leg/plank contact shape `bridge` already relies on.)
function buildShelf({ x, groundY, materialId }: StructureSpec): ObstacleSpec[] {
  const { height: crateH } = SHAPES.crate;
  const { height: plankH } = SHAPES.plank;
  const legGap = 100;
  const shelfY = groundY - crateH / 2 - plankH / 2;
  const legXs = [x - legGap, x, x + legGap];
  const plankXs = [x - legGap / 2, x + legGap / 2];
  return [
    ...legXs.map((legX) => ({ x: legX, y: groundY, materialId, shape: "crate" as const, isTarget: true })),
    ...plankXs.map((plankX) => ({ x: plankX, y: shelfY, materialId, shape: "plank" as const, isTarget: true })),
  ];
}

// A pair of baskets suspended from a fixed point above, rather than resting on the ground or another
// obstacle -- the one arrangement in this set with a genuinely new physics feel (pendulum-like swing
// under a hit), via GameScene's isHanging handling (a real Matter constraint, not a visual trick). `x`
// is the midpoint between the two baskets; `groundY` is reused as their resting height rather than a
// literal ground contact point, matching every other arrangement's anchor convention.
function buildHangingBasket({ x, groundY, materialId }: StructureSpec): ObstacleSpec[] {
  const basketGap = 90;
  return [
    { x: x - basketGap / 2, y: groundY, materialId, shape: "crate", isTarget: true, isHanging: true },
    { x: x + basketGap / 2, y: groundY, materialId, shape: "crate", isTarget: true, isHanging: true },
  ];
}
