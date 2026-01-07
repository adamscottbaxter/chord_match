import React from 'react';
import type { ChordType } from '../types';
import { AVAILABLE_CHORDS } from '../types';

interface ChordSelectorProps {
  selectedChords: ChordType[];
  onToggleChord: (chord: ChordType) => void;
}

export const ChordSelector: React.FC<ChordSelectorProps> = ({
  selectedChords,
  onToggleChord,
}) => {
  const isSelected = (chord: ChordType) => selectedChords.includes(chord);

  return (
    <div className="w-full">
      <label className="block text-lg font-semibold text-gray-700 mb-3">
        Select Chords You Know
      </label>
      <div className="grid grid-cols-4 gap-3">
        {AVAILABLE_CHORDS.map((chord) => (
          <button
            key={chord}
            onClick={() => onToggleChord(chord)}
            className={`
              py-3 px-4 rounded-lg font-semibold text-lg transition-all duration-200
              ${
                isSelected(chord)
                  ? 'bg-blue-600 text-white shadow-lg transform scale-105'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }
            `}
          >
            {chord}
          </button>
        ))}
      </div>
      {selectedChords.length > 0 && (
        <p className="mt-3 text-sm text-gray-600">
          Selected: {selectedChords.join(', ')}
        </p>
      )}
    </div>
  );
};
