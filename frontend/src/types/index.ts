export interface Song {
  title: string;
  artist: string;
  description: string;
  tutorials: Tutorial[];
}

export interface Tutorial {
  title: string;
  url: string;
  thumbnail: string;
}

export interface SearchRequest {
  chords: string[];
  skillLevel: number;
}

export interface SearchResponse {
  songs: Song[];
}

export const AVAILABLE_CHORDS = [
  'C', 'D', 'E', 'G', 'A', 'Em', 'Am', 'Dm'
] as const;

export type ChordType = typeof AVAILABLE_CHORDS[number];

export const SKILL_LEVELS = [
  { value: 1, label: 'Absolute Beginner' },
  { value: 2, label: 'Beginner' },
  { value: 3, label: 'Intermediate' },
  { value: 4, label: 'Advanced' },
  { value: 5, label: 'Expert' }
] as const;
