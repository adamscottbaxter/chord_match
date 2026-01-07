import React from 'react';
import { SKILL_LEVELS } from '../types';

interface SkillLevelSliderProps {
  skillLevel: number;
  onSkillLevelChange: (level: number) => void;
}

export const SkillLevelSlider: React.FC<SkillLevelSliderProps> = ({
  skillLevel,
  onSkillLevelChange,
}) => {
  return (
    <div className="w-full">
      <label className="block text-lg font-semibold text-gray-700 mb-3">
        Your Skill Level
      </label>
      <div className="space-y-2">
        {SKILL_LEVELS.map((level) => (
          <button
            key={level.value}
            onClick={() => onSkillLevelChange(level.value)}
            className={`
              w-full py-3 px-4 rounded-lg font-medium text-left transition-all duration-200
              ${
                skillLevel === level.value
                  ? 'bg-green-600 text-white shadow-lg'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }
            `}
          >
            <span className="font-bold">{level.value}.</span> {level.label}
          </button>
        ))}
      </div>
    </div>
  );
};
