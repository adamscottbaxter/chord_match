import React, { useState } from 'react';
import type { ChordType, Song } from '../types';
import { ChordSelector } from './ChordSelector';
import { SkillLevelSlider } from './SkillLevelSlider';
import { SongResults } from './SongResults';
import { findSongs } from '../services/api';

export const SearchForm: React.FC = () => {
  const [selectedChords, setSelectedChords] = useState<ChordType[]>([]);
  const [skillLevel, setSkillLevel] = useState<number>(2);
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleToggleChord = (chord: ChordType) => {
    setSelectedChords((prev) =>
      prev.includes(chord)
        ? prev.filter((c) => c !== chord)
        : [...prev, chord]
    );
  };

  const handleSubmit = async () => {
    if (selectedChords.length === 0) {
      setError('Please select at least one chord');
      return;
    }

    setLoading(true);
    setError(null);
    setSongs([]);

    try {
      const response = await findSongs({
        chords: selectedChords,
        skillLevel,
      });
      setSongs(response.songs);
    } catch (err) {
      console.error('Error fetching songs:', err);
      setError('Failed to fetch song recommendations. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
          Find Songs to Learn
        </h1>

        <div className="space-y-6">
          <ChordSelector
            selectedChords={selectedChords}
            onToggleChord={handleToggleChord}
          />

          <SkillLevelSlider
            skillLevel={skillLevel}
            onSkillLevelChange={setSkillLevel}
          />

          <button
            onClick={handleSubmit}
            disabled={loading || selectedChords.length === 0}
            className={`
              w-full py-4 px-6 rounded-lg font-bold text-lg transition-all duration-200
              ${
                loading || selectedChords.length === 0
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl'
              }
            `}
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg
                  className="animate-spin h-5 w-5 mr-3"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Finding Songs...
              </span>
            ) : (
              'Find Songs'
            )}
          </button>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}
        </div>
      </div>

      <SongResults songs={songs} />
    </div>
  );
};
