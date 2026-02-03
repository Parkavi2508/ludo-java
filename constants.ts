
import { PlayerColor, Coordinate } from './types';

export const COLORS: PlayerColor[] = ['red', 'green', 'yellow', 'blue'];

export const BOARD_SIZE = 15; // 15x15 grid

// Path mapping for the shared track (52 cells)
export const SHARED_PATH: Coordinate[] = [
  {x: 6, y: 13}, {x: 6, y: 12}, {x: 6, y: 11}, {x: 6, y: 10}, {x: 6, y: 9}, // Start Red side
  {x: 5, y: 8}, {x: 4, y: 8}, {x: 3, y: 8}, {x: 2, y: 8}, {x: 1, y: 8}, {x: 0, y: 8},
  {x: 0, y: 7}, {x: 0, y: 6},
  {x: 1, y: 6}, {x: 2, y: 6}, {x: 3, y: 6}, {x: 4, y: 6}, {x: 5, y: 6},
  {x: 6, y: 5}, {x: 6, y: 4}, {x: 6, y: 3}, {x: 6, y: 2}, {x: 6, y: 1}, {x: 6, y: 0},
  {x: 7, y: 0}, {x: 8, y: 0},
  {x: 8, y: 1}, {x: 8, y: 2}, {x: 8, y: 3}, {x: 8, y: 4}, {x: 8, y: 5},
  {x: 9, y: 6}, {x: 10, y: 6}, {x: 11, y: 6}, {x: 12, y: 6}, {x: 13, y: 6}, {x: 14, y: 6},
  {x: 14, y: 7}, {x: 14, y: 8},
  {x: 13, y: 8}, {x: 12, y: 8}, {x: 11, y: 8}, {x: 10, y: 8}, {x: 9, y: 8},
  {x: 8, y: 9}, {x: 8, y: 10}, {x: 8, y: 11}, {x: 8, y: 12}, {x: 8, y: 13}, {x: 8, y: 14},
  {x: 7, y: 14}, {x: 6, y: 14}
];

// Entry points on SHARED_PATH for each color
export const ENTRY_POINTS: Record<PlayerColor, number> = {
  red: 0,
  green: 13,
  yellow: 26,
  blue: 39
};

// Start offsets for indexing the shared path relative to the player
export const START_OFFSET: Record<PlayerColor, number> = {
  red: 0,
  green: 13,
  yellow: 26,
  blue: 39
};

// Home stretch coordinates
export const HOME_STRETCHES: Record<PlayerColor, Coordinate[]> = {
  red: [{x: 7, y: 13}, {x: 7, y: 12}, {x: 7, y: 11}, {x: 7, y: 10}, {x: 7, y: 9}, {x: 7, y: 8}],
  green: [{x: 1, y: 7}, {x: 2, y: 7}, {x: 3, y: 7}, {x: 4, y: 7}, {x: 5, y: 7}, {x: 6, y: 7}],
  yellow: [{x: 7, y: 1}, {x: 7, y: 2}, {x: 7, y: 3}, {x: 7, y: 4}, {x: 7, y: 5}, {x: 7, y: 6}],
  blue: [{x: 13, y: 7}, {x: 12, y: 7}, {x: 11, y: 7}, {x: 10, y: 7}, {x: 9, y: 7}, {x: 8, y: 7}]
};

export const BASE_COORDS: Record<PlayerColor, Coordinate[]> = {
  red: [{x: 1.5, y: 10.5}, {x: 3.5, y: 10.5}, {x: 1.5, y: 12.5}, {x: 3.5, y: 12.5}],
  green: [{x: 1.5, y: 1.5}, {x: 3.5, y: 1.5}, {x: 1.5, y: 3.5}, {x: 3.5, y: 3.5}],
  yellow: [{x: 10.5, y: 1.5}, {x: 12.5, y: 1.5}, {x: 10.5, y: 3.5}, {x: 12.5, y: 3.5}],
  blue: [{x: 10.5, y: 10.5}, {x: 12.5, y: 10.5}, {x: 10.5, y: 12.5}, {x: 12.5, y: 12.5}]
};

export const SAFE_CELLS = [
  {x: 6, y: 12}, // Red start
  {x: 2, y: 6},  // Green start area
  {x: 8, y: 2},  // Yellow start area
  {x: 12, y: 8}, // Blue start area
  {x: 6, y: 2},
  {x: 2, y: 8},
  {x: 8, y: 12},
  {x: 12, y: 6}
];
