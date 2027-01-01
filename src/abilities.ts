// segmentSplit/clusterBurst spawn multiple pieces from one fruit; spikePierce (arm now, stick on the
// next qualifying hit) and bounceBoost (instant velocity/restitution boost) don't -- kept as a
// separate PieceAbilityId so the piece tables below aren't forced to cover IDs that don't use them.
// See docs/specs/019-fruit-special-abilities-spike-pierce-banana.md.
export type PieceAbilityId = "segmentSplit" | "clusterBurst";
export type AbilityId = PieceAbilityId | "spikePierce" | "bounceBoost";

export interface SplitPiece {
  angleOffset: number;
  speedFactor: number;
}

// Segment Split (Orange): 3 wedges fan out within a narrow forward arc — still reads as "one
// orange, now several wedges" continuing roughly the same line, not scattering.
const SEGMENT_SPLIT_PIECES: SplitPiece[] = [
  { angleOffset: -0.3, speedFactor: 0.9 },
  { angleOffset: 0, speedFactor: 0.95 },
  { angleOffset: 0.3, speedFactor: 0.9 },
];

// Cluster Burst (Blueberry): 5 tiny berries scatter across the full circle — a deliberately
// different shape from Segment Split's narrow forward fan, not the same spread at a smaller size.
const CLUSTER_BURST_PIECES: SplitPiece[] = Array.from({ length: 5 }, (_, i) => ({
  angleOffset: (i / 5) * Math.PI * 2,
  speedFactor: 0.5,
}));

const ABILITY_PIECES: Record<PieceAbilityId, SplitPiece[]> = {
  segmentSplit: SEGMENT_SPLIT_PIECES,
  clusterBurst: CLUSTER_BURST_PIECES,
};

// Physics radius of each ability's spawned pieces (display size matches via setDisplaySize, since
// pieces reuse the parent fruit's existing texture rather than needing new art).
export const ABILITY_PIECE_RADIUS: Record<PieceAbilityId, number> = {
  segmentSplit: 12,
  clusterBurst: 6,
};

export function getAbilityPieces(ability: PieceAbilityId): SplitPiece[] {
  return ABILITY_PIECES[ability];
}
