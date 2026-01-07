import os
from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv
from routes.songs import songs_bp

# Load environment variables
load_dotenv()

app = Flask(__name__)

# Configure CORS
cors_origins = os.getenv('CORS_ORIGINS', 'http://localhost:5173').split(',')
CORS(app, resources={r"/api/*": {"origins": cors_origins}})

# Register blueprints
app.register_blueprint(songs_bp, url_prefix='/api')

@app.route('/')
def index():
    return {
        "message": "Chord Match API",
        "version": "1.0.0",
        "endpoints": {
            "/api/find-songs": "POST - Find song recommendations",
            "/api/health": "GET - Health check"
        }
    }

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    debug = os.getenv('FLASK_ENV') == 'development'
    app.run(host='0.0.0.0', port=port, debug=debug)
