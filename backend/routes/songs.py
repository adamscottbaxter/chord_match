from flask import Blueprint, request, jsonify
from services.claude_service import ClaudeService

songs_bp = Blueprint('songs', __name__)
claude_service = ClaudeService()

VALID_CHORDS = ['C', 'D', 'E', 'G', 'A', 'Em', 'Am', 'Dm']

@songs_bp.route('/find-songs', methods=['POST'])
def find_songs():
    """
    Find song recommendations based on chords and skill level.

    Request body:
        {
            "chords": ["C", "G", "Am"],
            "skillLevel": 2
        }

    Response:
        {
            "songs": [...]
        }
    """
    try:
        data = request.get_json()

        if not data:
            return jsonify({"error": "Request body must be JSON"}), 400

        chords = data.get('chords', [])
        skill_level = data.get('skillLevel')

        # Validation
        if not chords or not isinstance(chords, list):
            return jsonify({"error": "chords must be a non-empty array"}), 400

        if not skill_level or not isinstance(skill_level, int):
            return jsonify({"error": "skillLevel must be an integer"}), 400

        if skill_level < 1 or skill_level > 5:
            return jsonify({"error": "skillLevel must be between 1 and 5"}), 400

        # Validate chords
        invalid_chords = [c for c in chords if c not in VALID_CHORDS]
        if invalid_chords:
            return jsonify({
                "error": f"Invalid chords: {', '.join(invalid_chords)}. Valid chords are: {', '.join(VALID_CHORDS)}"
            }), 400

        # Get recommendations from Claude
        songs = claude_service.get_song_recommendations(chords, skill_level)

        return jsonify({"songs": songs}), 200

    except ValueError as e:
        return jsonify({"error": str(e)}), 500
    except Exception as e:
        print(f"Unexpected error: {e}")
        return jsonify({"error": "Internal server error"}), 500

@songs_bp.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({"status": "healthy"}), 200
