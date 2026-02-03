
import React from 'react';
import { Rotate3d } from 'lucide-react';

interface Props {
  value: number | null;
  rolling: boolean;
  onClick: () => void;
  disabled: boolean;
}

const Dice: React.FC<Props> = ({ value, rolling, onClick, disabled }) => {
  const dotPositions = {
    1: [[50, 50]],
    2: [[25, 25], [75, 75]],
    3: [[25, 25], [50, 50], [75, 75]],
    4: [[25, 25], [25, 75], [75, 25], [75, 75]],
    5: [[25, 25], [25, 75], [50, 50], [75, 25], [75, 75]],
    6: [[25, 25], [25, 50], [25, 75], [75, 25], [75, 50], [75, 75]],
  };

  const currentDots = value ? dotPositions[value as keyof typeof dotPositions] : [];

  return (
    <button
      onClick={onClick}
      disabled={disabled || rolling}
      className={`relative w-20 h-20 group transition-all duration-300 ${disabled ? 'opacity-40 grayscale cursor-not-allowed' : 'hover:scale-110 active:scale-95'}`}
    >
      <div className={`w-full h-full bg-white rounded-2xl shadow-xl flex items-center justify-center overflow-hidden transition-all duration-500 ${rolling ? 'animate-spin' : ''}`}>
        {value ? (
          <div className="relative w-full h-full p-2">
            {currentDots.map(([x, y], i) => (
              <div
                key={i}
                className="absolute w-3 h-3 bg-slate-900 rounded-full shadow-inner"
                style={{ left: `${x}%`, top: `${y}%`, transform: 'translate(-50%, -50%)' }}
              />
            ))}
          </div>
        ) : (
          <Rotate3d size={40} className="text-slate-300 animate-pulse" />
        )}
      </div>
      
      {!disabled && !rolling && !value && (
        <div className="absolute -top-1 -right-1 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-yellow-500"></span>
        </div>
      )}
    </button>
  );
};

export default Dice;
