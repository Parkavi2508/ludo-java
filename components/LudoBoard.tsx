
import React from 'react';
import { Player, PlayerColor, Coordinate } from '../types';
import { BOARD_SIZE, SHARED_PATH, ENTRY_POINTS, HOME_STRETCHES, BASE_COORDS, SAFE_CELLS } from '../constants';
import { Star } from 'lucide-react';

interface Props {
  players: Player[];
  currentPlayerIndex: number;
  mustMove: boolean;
  onPieceClick: (index: number) => void;
  validMoves: number[];
}

const LudoBoard: React.FC<Props> = ({ players, currentPlayerIndex, mustMove, onPieceClick, validMoves }) => {
  const cellSize = 40;
  const boardSizePx = BOARD_SIZE * cellSize;

  const getPieceCoord = (piece: any): Coordinate => {
    if (piece.position === -1) {
      return BASE_COORDS[piece.color][piece.index];
    }
    if (piece.position >= 52) {
      const stretch = HOME_STRETCHES[piece.color];
      return stretch[piece.position - 52] || stretch[5];
    }
    const entry = ENTRY_POINTS[piece.color];
    const absIdx = (entry + piece.position) % 52;
    return SHARED_PATH[absIdx];
  };

  const renderCell = (x: number, y: number) => {
    const isSafe = SAFE_CELLS.some(c => c.x === x && c.y === y);
    const isHomePath = Object.values(HOME_STRETCHES).some(stretch => stretch.some(c => c.x === x && c.y === y));
    let color = 'slate-900';
    
    // Colorize specific areas
    if (x >= 0 && x < 6 && y >= 9 && y <= 14) color = 'red-900/20'; // Red base area
    if (x >= 0 && x < 6 && y >= 0 && y <= 5) color = 'green-900/20'; // Green base area
    if (x >= 9 && x <= 14 && y >= 0 && y <= 5) color = 'yellow-900/20'; // Yellow base area
    if (x >= 9 && x <= 14 && y >= 9 && y <= 14) color = 'blue-900/20'; // Blue base area

    // Home paths
    if (x === 7 && y > 7 && y < 14) color = 'red-500/40';
    if (y === 7 && x > 0 && x < 7) color = 'green-500/40';
    if (x === 7 && y > 0 && y < 7) color = 'yellow-500/40';
    if (y === 7 && x > 7 && x < 14) color = 'blue-500/40';

    // Start spots
    if (x === 6 && y === 12) color = 'red-500/60';
    if (x === 2 && y === 6) color = 'green-500/60';
    if (x === 8 && y === 2) color = 'yellow-500/60';
    if (x === 12 && y === 8) color = 'blue-500/60';

    return (
      <rect
        key={`cell-${x}-${y}`}
        x={x * cellSize}
        y={y * cellSize}
        width={cellSize}
        height={cellSize}
        className={`fill-${color} stroke-slate-800/50 stroke-1`}
      />
    );
  };

  return (
    <div className="relative shadow-2xl rounded-xl overflow-hidden border-8 border-slate-900 p-1 bg-slate-800">
      <svg width={boardSizePx} height={boardSizePx} viewBox={`0 0 ${boardSizePx} ${boardSizePx}`}>
        {/* Background Cells */}
        {Array.from({ length: BOARD_SIZE }).map((_, y) => 
          Array.from({ length: BOARD_SIZE }).map((_, x) => renderCell(x, y))
        )}

        {/* Safe Star Decorations */}
        {SAFE_CELLS.map((c, i) => (
          <g key={`star-${i}`} transform={`translate(${c.x * cellSize + cellSize/2}, ${c.y * cellSize + cellSize/2})`}>
             <path d="M0 -8 L2 -3 L7 -3 L3 1 L5 6 L0 3 L-5 6 L-3 1 L-7 -3 L-2 -3 Z" className="fill-slate-100/20" />
          </g>
        ))}

        {/* Center Home Triangle */}
        <g>
          <path d={`M${6*cellSize} ${6*cellSize} L${7.5*cellSize} ${7.5*cellSize} L${6*cellSize} ${9*cellSize} Z`} className="fill-green-500/40" />
          <path d={`M${6*cellSize} ${6*cellSize} L${7.5*cellSize} ${7.5*cellSize} L${9*cellSize} ${6*cellSize} Z`} className="fill-yellow-500/40" />
          <path d={`M${9*cellSize} ${6*cellSize} L${7.5*cellSize} ${7.5*cellSize} L${9*cellSize} ${9*cellSize} Z`} className="fill-blue-500/40" />
          <path d={`M${6*cellSize} ${9*cellSize} L${7.5*cellSize} ${7.5*cellSize} L${9*cellSize} ${9*cellSize} Z`} className="fill-red-500/40" />
        </g>

        {/* Player Pieces */}
        {players.map((p, pIdx) => (
          <g key={`player-${p.id}`}>
            {p.pieces.map((piece, idx) => {
              const { x, y } = getPieceCoord(piece);
              const isTurn = currentPlayerIndex === pIdx;
              const canMove = isTurn && mustMove && validMoves.includes(idx);
              const isAtHome = piece.position === 58;

              if (isAtHome) return null;

              return (
                <g 
                  key={piece.id}
                  onClick={() => canMove && onPieceClick(idx)}
                  className={`cursor-pointer transition-all duration-300 transform-gpu ${canMove ? 'hover:scale-110 drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]' : ''}`}
                >
                  {canMove && (
                    <circle 
                      cx={x * cellSize + cellSize/2} 
                      cy={y * cellSize + cellSize/2} 
                      r={cellSize * 0.45} 
                      className="fill-white/20 animate-ping" 
                    />
                  )}
                  <circle
                    cx={x * cellSize + cellSize/2}
                    cy={y * cellSize + cellSize/2}
                    r={cellSize * 0.35}
                    className={`fill-${p.color}-500 stroke-white stroke-2 shadow-lg`}
                  />
                  <circle
                    cx={x * cellSize + cellSize/2}
                    cy={y * cellSize + cellSize/2}
                    r={cellSize * 0.15}
                    className="fill-white/30"
                  />
                </g>
              );
            })}
          </g>
        ))}
      </svg>
    </div>
  );
};

export default LudoBoard;
