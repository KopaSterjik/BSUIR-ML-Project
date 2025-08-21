from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)
app.secret_key = os.getenv('FLASK_SECRET_KEY')

LASTFM_API_KEY = 'f496249ea6adfd5ea6df98859c7dcea1'
LASTFM_API_URL = "http://ws.audioscrobbler.com/2.0/"

def get_lastfm_track_recommendations(track, artist=None):
    params = {
        'method': 'track.getsimilar',
        'track': track,
        'api_key': LASTFM_API_KEY,
        'format': 'json',
        'limit': 5
    }
    if artist:
        params['artist'] = artist
    
    try:
        response = requests.get(LASTFM_API_URL, params=params)
        response.raise_for_status()
        data = response.json()
        return [{
            'name': item['name'],
            'artist': item['artist']['name'],
            'match': float(item['match'])
        } for item in data.get('similartracks', {}).get('track', [])]
    except Exception as e:
        print(f"Last.fm API error (track): {e}")
        return []

def get_lastfm_artist_recommendations(artist):
    params = {
        'method': 'artist.gettoptracks',
        'artist': artist,
        'api_key': LASTFM_API_KEY,
        'format': 'json',
        'limit': 5
    }
    try:
        response = requests.get(LASTFM_API_URL, params=params)
        response.raise_for_status()
        data = response.json()
        return [{
            'name': item['name'],
            'artist': artist,
            'match': 0.9 
        } for item in data.get('toptracks', {}).get('track', [])]
    except Exception as e:
        print(f"Last.fm API error (artist): {e}")
        return []

@app.route('/recommend')
def recommend():
    query = request.args.get('song', '').strip()
    if not query:
        return jsonify({'error': 'Empty query'}), 400

    # Парсим запрос 
    parts = [p.strip() for p in query.split('-', 1)]
    artist = parts[0] if len(parts) > 0 else None
    track = parts[1] if len(parts) > 1 else None

    recommendations = []
    
    if artist and track:
        recommendations = get_lastfm_track_recommendations(track, artist)
    elif artist:
        recommendations = get_lastfm_artist_recommendations(artist)
    elif track:
        recommendations = get_lastfm_track_recommendations(track)

    if not recommendations:
        recommendations = [
            {"name": "Bohemian Rhapsody", "artist": "Queen", "match": 0.95},
            {"name": "Blinding Lights", "artist": "The Weeknd", "match": 0.92},
            {"name": "Yesterday", "artist": "The Beatles", "match": 0.88}
        ]

    return jsonify(recommendations)

if __name__ == '__main__':
    app.run(port=8080, debug=True)