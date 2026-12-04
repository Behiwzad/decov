/** Wall/floor masks as normalized polygons (0..1) — the shape the visualizer expects. */
export type SegmentMask = {
  label: "wall" | "floor";
  confidence: number;
  polygon: [number, number][];
};

/** Rough demo masks, used only when the real model cannot run. */
export const MOCK_MASKS: SegmentMask[] = [
  { label: "wall", confidence: 0.97, polygon: [[0, 0], [1, 0], [1, 0.6], [0.72, 0.64], [0.28, 0.66], [0, 0.63]] },
  { label: "floor", confidence: 0.95, polygon: [[0, 0.63], [0.28, 0.66], [0.72, 0.64], [1, 0.6], [1, 1], [0, 1]] },
];
