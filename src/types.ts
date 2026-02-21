export type Tile = {
  id: string; // Unique ID for React key (critical for animation)
  value: number; // 2, 4, 8, etc.
  position: [number, number]; // [row, col]
};

export type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";

export type GameState = {
  tiles: Tile[];
  score: number;
  bestScore: number;
  status: "PLAYING" | "WON" | "LOST";
};
