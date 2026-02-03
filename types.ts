
export type PlayerColor = 'red' | 'green' | 'yellow' | 'blue';

export interface Piece {
  id: string;
  position: number; // -1 means in base, 0-51 are main path, 52-57 are home stretch, 58 is home
  color: PlayerColor;
  index: number;
}

export interface Player {
  id: PlayerColor;
  color: PlayerColor;
  pieces: Piece[];
  isAI: boolean;
  name: string;
}

export interface GameState {
  players: Player[];
  currentPlayerIndex: number;
  diceValue: number | null;
  isRolling: boolean;
  canRoll: boolean;
  mustMove: boolean;
  winner: PlayerColor | null;
  history: string[];
  lastMessage: string;
}

export interface Coordinate {
  x: number;
  y: number;
}
