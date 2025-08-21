const LASTFM_API_KEY = 'f496249ea6adfd5ea6df98859c7dcea1';
const FLASK_API_URL = 'http://127.0.0.1:8080/recommend';

document.addEventListener('DOMContentLoaded', () => {
    const searchBtn = document.getElementById('searchBtn');
    const songInput = document.getElementById('songInput');
    const resultsDiv = document.getElementById('results');

    searchBtn.addEventListener('click', getRecommendations);
    songInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') getRecommendations();
    });

    async function getRecommendations() {
        const query = songInput.value.trim();
        if (!query) {
            showMessage("Введите запрос", "fas fa-exclamation-circle");
            return;
        }

        showLoading();

        try {
            const response = await fetch(`${FLASK_API_URL}?song=${encodeURIComponent(query)}`, {
                headers: {
                    'Accept': 'application/json'
                }
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.error) {
                showMessage(data.error, "fas fa-exclamation-triangle");
                return;
            }

            if (data.length === 0) {
                showMessage("Ничего не найдено", "fas fa-times-circle");
                return;
            }

            displayResults(data);
        } catch (error) {
            console.error("Error:", error);
            showMessage("Ошибка подключения к серверу", "fas fa-server");
            // Показываем локальные данные при ошибке
            showLocalResults(query);
        }
    }

    function displayResults(tracks) {
        resultsDiv.innerHTML = '';
        
        tracks.forEach(track => {
            const item = document.createElement('div');
            item.className = 'result-item';
            item.innerHTML = `
                <div class="track-name">${track.name}</div>
                <div class="artist">${track.artist}</div>
                ${track.match ? `
                <div class="lastfm-meta">
                    <span class="match">Совпадение: ${Math.round(track.match * 100)}%</span>
                </div>
                ` : ''}
            `;
            resultsDiv.appendChild(item);
        });
    }

    function showLocalResults(query) {
        const localData = [
            {name: "Bohemian Rhapsody", artist: "Queen", match: 0.95},
            {name: "Blinding Lights", artist: "The Weeknd", match: 0.92}
        ];
        
        const filtered = localData.filter(item => 
            item.name.toLowerCase().includes(query.toLowerCase()) || 
            item.artist.toLowerCase().includes(query.toLowerCase())
        );
        
        if (filtered.length > 0) {
            displayResults(filtered);
            showMessage("Используются локальные данные", "fas fa-info-circle");
        } else {
            showMessage("Ничего не найдено даже в локальной базе", "fas fa-times-circle");
        }
    }

    function showLoading() {
        resultsDiv.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Ищем рекомендации...</div>';
    }

    function showMessage(text, icon) {
        const msg = document.createElement('div');
        msg.className = 'message';
        msg.innerHTML = `<i class="${icon}"></i> ${text}`;
        resultsDiv.appendChild(msg);
    }
});
// Добавить перехват ошибок для Last.fm API
async function getLastfmData(query) {
    try {
        const response = await fetch(`http://ws.audioscrobbler.com/2.0/?method=track.getInfo&api_key=${LASTFM_API_KEY}&artist=${encodeURIComponent(artist)}&track=${encodeURIComponent(track)}&format=json`);
        return await response.json();
    } catch (error) {
        console.error("Last.fm error:", error);
        return null;
    }
}

// Добавить переключатель темы
const themeToggle = document.createElement('button');
themeToggle.className = 'theme-toggle';
themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
themeToggle.addEventListener('click', toggleTheme);
document.querySelector('header').appendChild(themeToggle);

function toggleTheme() {
    document.body.classList.toggle('light-mode');
}
// В script.js
const wave = document.querySelector('.wave');

// Для демонстрации - пульсация при клике
document.addEventListener('click', () => {
  wave.style.animation = 'none';
  wave.offsetHeight; /* Триггер рефлоу */
  wave.style.animation = 'wave 15s linear infinite, pulse-wave 0.5s ease-in-out';
});

