import os
import json
import re
from anthropic import Anthropic

class ClaudeService:
    def __init__(self):
        api_key = os.getenv('ANTHROPIC_API_KEY')
        if not api_key:
            raise ValueError("ANTHROPIC_API_KEY environment variable is not set")
        self.client = Anthropic(api_key=api_key)
        self.model = "claude-3-5-sonnet-20241022"

    def get_song_recommendations(self, chords, skill_level):
        """
        Get song recommendations from Claude based on chords and skill level.

        Args:
            chords: List of chord names (e.g., ['C', 'G', 'Am'])
            skill_level: Integer from 1-5 representing skill level

        Returns:
            List of song dictionaries with title, artist, description, and tutorials
        """
        skill_descriptions = {
            1: "Absolute Beginner - just started learning guitar, needs very simple songs with slow chord changes",
            2: "Beginner - can play basic chords but still developing muscle memory and strumming",
            3: "Intermediate - comfortable with chord changes, can handle moderate tempo songs",
            4: "Advanced - proficient with complex chord progressions and faster songs",
            5: "Expert - can play challenging songs with complex techniques"
        }

        skill_description = skill_descriptions.get(skill_level, skill_descriptions[2])
        chords_str = ", ".join(chords)

        prompt = f"""You are a guitar instructor helping students find songs to learn.

The student knows these chords: {chords_str}
Their skill level is: {skill_description}

Please recommend exactly 5 songs that:
1. Use ONLY the chords they know (or a subset of them)
2. Match their skill level appropriately
3. Are popular/well-known songs with good YouTube tutorials available

For each song, provide:
- Song title and artist
- Brief description of why it's a good match (difficulty, strumming pattern, chord progression)
- 1-2 YouTube tutorial URLs that are high-quality and beginner-friendly

Return your response as a valid JSON array with this exact structure:
[
  {{
    "title": "Song Title",
    "artist": "Artist Name",
    "description": "Why this song is good for this skill level and these chords...",
    "tutorials": [
      {{
        "title": "Descriptive tutorial title",
        "url": "https://youtube.com/watch?v=VIDEO_ID"
      }}
    ]
  }}
]

IMPORTANT: Return ONLY the JSON array, no additional text before or after."""

        try:
            message = self.client.messages.create(
                model=self.model,
                max_tokens=4096,
                messages=[
                    {"role": "user", "content": prompt}
                ]
            )

            response_text = message.content[0].text

            # Extract JSON from response (in case Claude adds extra text)
            json_match = re.search(r'\[.*\]', response_text, re.DOTALL)
            if json_match:
                response_text = json_match.group(0)

            songs = json.loads(response_text)

            # Add YouTube thumbnails
            for song in songs:
                for tutorial in song.get('tutorials', []):
                    video_id = self._extract_video_id(tutorial['url'])
                    if video_id:
                        tutorial['thumbnail'] = f"https://img.youtube.com/vi/{video_id}/maxresdefault.jpg"
                    else:
                        tutorial['thumbnail'] = ""

            return songs

        except json.JSONDecodeError as e:
            print(f"Failed to parse Claude response as JSON: {e}")
            print(f"Response was: {response_text}")
            raise ValueError("Failed to parse AI response")
        except Exception as e:
            print(f"Error calling Claude API: {e}")
            raise

    def _extract_video_id(self, url):
        """Extract YouTube video ID from various URL formats."""
        patterns = [
            r'(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})',
            r'youtube\.com\/embed\/([a-zA-Z0-9_-]{11})',
            r'youtube\.com\/v\/([a-zA-Z0-9_-]{11})'
        ]

        for pattern in patterns:
            match = re.search(pattern, url)
            if match:
                return match.group(1)
        return None
