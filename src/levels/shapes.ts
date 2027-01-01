export type ShapeId = "crate" | "plank";

export interface ShapeDef {
  id: ShapeId;
  width: number;
  height: number;
}

export const SHAPES: Record<ShapeId, ShapeDef> = {
  crate: { id: "crate", width: 64, height: 64 },
  plank: { id: "plank", width: 150, height: 26 },
};

export const VALID_SHAPE_IDS: readonly ShapeId[] = ["crate", "plank"];
