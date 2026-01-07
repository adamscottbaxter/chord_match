import React from 'react';
import type { Song } from '../types';

interface SongResultsProps {
  songs: Song[];
}

export const SongResults: React.FC<SongResultsProps> = ({ songs }) => {
  if (songs.length === 0) {
    return null;
  }

  return (
    <div className="w-full mt-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">
        Recommended Songs for You
      </h2>
      <div className="space-y-6">
        {songs.map((song, index) => (
          <div
            key={index}
            className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow"
          >
            <h3 className="text-xl font-bold text-gray-900">
              {song.title}
            </h3>
            <p className="text-gray-600 italic mb-3">{song.artist}</p>
            <p className="text-gray-700 mb-4">{song.description}</p>

            <div className="space-y-3">
              <h4 className="font-semibold text-gray-800">Tutorials:</h4>
              {song.tutorials.map((tutorial, tutIndex) => (
                <div
                  key={tutIndex}
                  className="flex items-start gap-4 bg-gray-50 p-3 rounded-lg"
                >
                  {tutorial.thumbnail && (
                    <img
                      src={tutorial.thumbnail}
                      alt={tutorial.title}
                      className="w-32 h-20 object-cover rounded"
                      onError={(e) => {
                        // Fallback if thumbnail fails to load
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  )}
                  <div className="flex-1">
                    <a
                      href={tutorial.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 font-medium hover:underline"
                    >
                      {tutorial.title}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
