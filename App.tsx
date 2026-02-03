
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameState, PlayerColor, Piece, Player } from './types';
import { COLORS, SHARED_PATH, ENTRY_POINTS, HOME_STRETCHES, BASE_COORDS, SAFE_CELLS } from './constants';
import { gemini } from './services/geminiService';
import LudoBoard from './components/LudoBoard';
import Dice from './components/Dice';
import { Trophy, Bot, User, RotateCcw, MessageSquare, History } from 'lucide-react';

const INITIAL_PIECES = (color: PlayerColor): Piece[] => 
  Array.from({ length: 4 }).map((_, i) => ({
    id: `${color}-${i}`,
    position: -1,
    color,
    index: i
  }));

const INITIAL_PLAYERS: Player[] = [
  { id: 'red', color: 'red', pieces: INITIAL_PIECES('red'), isAI: false, name: 'You' },
  { id: 'yellow', color: 'yellow', pieces: INITIAL_PIECES('yellow'), isAI: true, name: 'Gemini AI' }
];

export default function App() {
  const [gameState, setGameState] = useState<GameState>({
    players: INITIAL_PLAYERS,
    currentPlayerIndex: 0,
    diceValue: null,
    isRolling: false,
    canRoll: true,
    mustMove: false,
    winner: null,
    history: ['Game Started!'],
    lastMessage: 'Welcome to Ludo AI Master. Roll the dice to begin!'
  });

  const [aiThinking, setAiThinking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const addHistory = (msg: string) => {
    setGameState(prev => ({
      ...prev,
      history: [...prev.history.slice(-10), msg],
      lastMessage: msg
    }));
  };

  const getValidMoves = (player: Player, dice: number): number[] => {
    const valid: number[] = [];
    player.pieces.forEach((piece, idx) => {
      if (piece.position === -1) {
        if (dice === 6) valid.push(idx);
      } else if (piece.position + dice <= 57) {
        valid.push(idx);
      }
    });
    return valid;
  };

  const checkCaptures = (activePlayerId: PlayerColor, newPos: number, players: Player[]): Player[] => {
    if (newPos === -1 || newPos > 51) return players; // No capture in base or home stretch

    // Convert newPos to absolute coordinate
    const entry = ENTRY_POINTS[activePlayerId];
    const absoluteIndex = (entry + newPos) % 52;
    const targetCoord = SHARED_PATH[absoluteIndex];

    // Is this a safe cell?
    const isSafe = SAFE_CELLS.some(c => c.x === targetCoord.x && c.y === targetCoord.y);
    if (isSafe) return players;

    return players.map(p => {
      if (p.id === activePlayerId) return p;
      return {
        ...p,
        pieces: p.pieces.map(pc => {
          if (pc.position === -1 || pc.position > 51) return pc;
          const pEntry = ENTRY_POINTS[p.color];
          const pAbsoluteIndex = (pEntry + pc.position) % 52;
          const pCoord = SHARED_PATH[pAbsoluteIndex];
          
          if (pCoord.x === targetCoord.x && pCoord.y === targetCoord.y) {
            addHistory(`${activePlayerId.toUpperCase()} captured ${p.color.toUpperCase()}!`);
            return { ...pc, position: -1 };
          }
          return pc;
        })
      };
    });
  };

  const handleMove = useCallback(async (pieceIndex: number) => {
    const { players, currentPlayerIndex, diceValue } = gameState;
    if (diceValue === null) return;

    const currentPlayer = players[currentPlayerIndex];
    const piece = currentPlayer.pieces[pieceIndex];
    let newPos = piece.position;

    if (newPos === -1) {
      if (diceValue === 6) newPos = 0;
    } else {
      newPos += diceValue;
    }

    const newPlayers = players.map((p, i) => {
      if (i !== currentPlayerIndex) return p;
      return {
        ...p,
        pieces: p.pieces.map((pc, idx) => idx === pieceIndex ? { ...pc, position: newPos } : pc)
      };
    });

    const finalPlayers = checkCaptures(currentPlayer.color, newPos, newPlayers);

    // Check Win
    const hasWon = finalPlayers[currentPlayerIndex].pieces.every(p => p.position >= 57);
    if (hasWon) {
      setGameState(prev => ({ ...prev, winner: currentPlayer.color, players: finalPlayers }));
      return;
    }

    // Next turn logic
    const shouldRollAgain = diceValue === 6;
    const nextPlayerIndex = shouldRollAgain ? currentPlayerIndex : (currentPlayerIndex + 1) % players.length;

    setGameState(prev => ({
      ...prev,
      players: finalPlayers,
      currentPlayerIndex: nextPlayerIndex,
      diceValue: null,
      canRoll: true,
      mustMove: false,
      lastMessage: shouldRollAgain ? `Roll again, ${players[currentPlayerIndex].name}!` : `It's ${players[nextPlayerIndex].name}'s turn.`
    }));
  }, [gameState]);

  const handleRoll = async () => {
    if (!gameState.canRoll || gameState.winner) return;

    setGameState(prev => ({ ...prev, isRolling: true, canRoll: false }));
    
    // Animation delay
    await new Promise(r => setTimeout(r, 600));

    const roll = Math.floor(Math.random() * 6) + 1;
    const validMoves = getValidMoves(gameState.players[gameState.currentPlayerIndex], roll);

    if (validMoves.length === 0) {
      addHistory(`${gameState.players[gameState.currentPlayerIndex].name} rolled a ${roll} but has no moves.`);
      setTimeout(() => {
        setGameState(prev => ({
          ...prev,
          diceValue: roll,
          isRolling: false,
          currentPlayerIndex: (prev.currentPlayerIndex + 1) % prev.players.length,
          canRoll: true,
          mustMove: false
        }));
      }, 1000);
    } else if (validMoves.length === 1 && !gameState.players[gameState.currentPlayerIndex].isAI) {
      // Auto-move if only one option for human
      setGameState(prev => ({ ...prev, diceValue: roll, isRolling: false, mustMove: true }));
      setTimeout(() => handleMove(validMoves[0]), 500);
    } else {
      setGameState(prev => ({ ...prev, diceValue: roll, isRolling: false, mustMove: true }));
    }
  };

  // AI Turn Handling
  useEffect(() => {
    const player = gameState.players[gameState.currentPlayerIndex];
    if (player.isAI && gameState.canRoll && !gameState.winner && !gameState.isRolling) {
      const timer = setTimeout(() => handleRoll(), 1000);
      return () => clearTimeout(timer);
    }
  }, [gameState.currentPlayerIndex, gameState.canRoll]);

  useEffect(() => {
    const player = gameState.players[gameState.currentPlayerIndex];
    if (player.isAI && gameState.mustMove && gameState.diceValue !== null) {
      const performAIMove = async () => {
        setAiThinking(true);
        const validMoves = getValidMoves(player, gameState.diceValue!);
        const { pieceIndex, comment } = await gemini.getAIMove(gameState, validMoves);
        setGameState(prev => ({ ...prev, lastMessage: comment }));
        setAiThinking(false);
        setTimeout(() => handleMove(pieceIndex), 1000);
      };
      performAIMove();
    }
  }, [gameState.mustMove, gameState.diceValue]);

  const resetGame = () => {
    setGameState({
      players: INITIAL_PLAYERS,
      currentPlayerIndex: 0,
      diceValue: null,
      isRolling: false,
      canRoll: true,
      mustMove: false,
      winner: null,
      history: ['Game Reset!'],
      lastMessage: 'Game reset. Roll to start!'
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row p-4 gap-6 items-center justify-center">
      {/* Sidebar - Game Info */}
      <div className="w-full md:w-80 flex flex-col gap-4 self-stretch">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <h1 className="text-3xl font-game text-yellow-500 mb-2 tracking-wider">LUDO AI MASTER</h1>
          <p className="text-slate-400 text-sm mb-6">Battle against Gemini Pro in the ultimate board game showdown.</p>
          
          <div className="space-y-4">
            {gameState.players.map((p, i) => (
              <div key={p.id} className={`flex items-center gap-3 p-3 rounded-xl transition-all ${gameState.currentPlayerIndex === i ? 'bg-slate-800 ring-2 ring-yellow-500 scale-105' : 'bg-slate-950'}`}>
                <div className={`w-4 h-4 rounded-full bg-${p.color}-500 shadow-lg shadow-${p.color}-500/50`} />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{p.name}</span>
                    {p.isAI ? <Bot size={14} className="text-blue-400" /> : <User size={14} className="text-green-400" />}
                  </div>
                  <div className="text-[10px] uppercase text-slate-500">
                    {p.pieces.filter(pc => pc.position >= 57).length} / 4 Home
                  </div>
                </div>
                {gameState.currentPlayerIndex === i && !gameState.winner && (
                  <div className="animate-pulse text-yellow-500 text-xs font-bold">THINKING...</div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex-1 overflow-hidden flex flex-col shadow-xl">
          <div className="flex items-center gap-2 mb-3 text-slate-400 font-semibold border-b border-slate-800 pb-2">
            <History size={16} />
            <span>GAME LOG</span>
          </div>
          <div className="flex-1 overflow-y-auto text-xs space-y-2 pr-2 scrollbar-thin scrollbar-thumb-slate-700">
            {gameState.history.map((msg, i) => (
              <div key={i} className="p-2 bg-slate-950 rounded border-l-2 border-yellow-500/50">
                {msg}
              </div>
            ))}
          </div>
        </div>

        <button 
          onClick={resetGame}
          className="bg-slate-800 hover:bg-slate-700 p-3 rounded-xl flex items-center justify-center gap-2 transition-colors border border-slate-700"
        >
          <RotateCcw size={18} />
          Reset Board
        </button>
      </div>

      {/* Main Board Area */}
      <div className="relative flex flex-col items-center gap-8">
        <div className="relative group">
          <LudoBoard 
            players={gameState.players} 
            currentPlayerIndex={gameState.currentPlayerIndex}
            mustMove={gameState.mustMove && !gameState.players[gameState.currentPlayerIndex].isAI}
            onPieceClick={handleMove}
            validMoves={gameState.diceValue !== null ? getValidMoves(gameState.players[gameState.currentPlayerIndex], gameState.diceValue) : []}
          />
          
          {gameState.winner && (
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center rounded-2xl z-50 animate-in fade-in zoom-in duration-500">
              <Trophy size={80} className="text-yellow-500 mb-4 animate-bounce" />
              <h2 className="text-5xl font-game text-white mb-2">VICTORY!</h2>
              <p className="text-2xl text-yellow-400 mb-8 uppercase tracking-widest">{gameState.winner} HAS WON</p>
              <button 
                onClick={resetGame}
                className="bg-yellow-500 hover:bg-yellow-600 text-black px-8 py-3 rounded-full font-bold transition-transform hover:scale-110 active:scale-95 shadow-xl shadow-yellow-500/20"
              >
                PLAY AGAIN
              </button>
            </div>
          )}
        </div>

        {/* Action Bar */}
        <div className="w-full max-w-lg bg-slate-900/80 backdrop-blur border border-slate-800 p-4 rounded-3xl flex items-center gap-6 shadow-2xl">
          <div className="flex-1 flex items-center gap-4">
             <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
               <Dice 
                 value={gameState.diceValue} 
                 rolling={gameState.isRolling} 
                 onClick={handleRoll} 
                 disabled={!gameState.canRoll || gameState.players[gameState.currentPlayerIndex].isAI} 
               />
             </div>
             <div className="flex-1">
               <div className="flex items-center gap-2 text-slate-400 mb-1">
                 <MessageSquare size={14} className="text-yellow-500" />
                 <span className="text-[10px] font-bold uppercase tracking-wider">Gemini Commentator</span>
               </div>
               <p className={`text-sm italic leading-tight transition-opacity ${aiThinking ? 'opacity-50' : 'opacity-100'}`}>
                "{gameState.lastMessage}"
               </p>
             </div>
          </div>
        </div>
      </div>

      {/* Tailwind color safelist */}
      <div className="hidden bg-red-500 bg-green-500 bg-yellow-500 bg-blue-500 shadow-red-500 shadow-green-500 shadow-yellow-500 shadow-blue-500 border-red-500 border-green-500 border-yellow-500 border-blue-500 ring-red-500 ring-green-500 ring-yellow-500 ring-blue-500" />
    </div>
  );
}
