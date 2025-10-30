// Play sample interaction
document.getElementById('play-sample').addEventListener('click', () => {
    alert('Playing sample track... 🎵');
});

// Basic search handling
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const languageSelect = document.getElementById('language-select');
const resultsContainer = document.getElementById('search-results');
const favoritesListEl = document.getElementById('favorites-list');

// Populate languages dynamically with many options mapped to iTunes country codes
const languages = [
    { code: 'en', label: 'English', country: 'US' },
    { code: 'es', label: 'Spanish', country: 'ES' },
    { code: 'fr', label: 'French', country: 'FR' },
    { code: 'de', label: 'German', country: 'DE' },
    { code: 'it', label: 'Italian', country: 'IT' },
    { code: 'pt', label: 'Portuguese', country: 'PT' },
    { code: 'pt-BR', label: 'Portuguese (Brazil)', country: 'BR' },
    { code: 'hi', label: 'Hindi', country: 'IN' },
    { code: 'ta', label: 'Tamil', country: 'IN' },
    { code: 'te', label: 'Telugu', country: 'IN' },
    { code: 'ml', label: 'Malayalam', country: 'IN' },
    { code: 'mr', label: 'Marathi', country: 'IN' },
    { code: 'bn', label: 'Bengali', country: 'IN' },
    { code: 'pa', label: 'Punjabi', country: 'IN' },
    { code: 'gu', label: 'Gujarati', country: 'IN' },
    { code: 'kn', label: 'Kannada', country: 'IN' },
    { code: 'ur', label: 'Urdu', country: 'PK' },
    { code: 'zh', label: 'Chinese (Simplified)', country: 'CN' },
    { code: 'zh-HK', label: 'Chinese (Hong Kong)', country: 'HK' },
    { code: 'zh-TW', label: 'Chinese (Taiwan)', country: 'TW' },
    { code: 'ja', label: 'Japanese', country: 'JP' },
    { code: 'ko', label: 'Korean', country: 'KR' },
    { code: 'ru', label: 'Russian', country: 'RU' },
    { code: 'tr', label: 'Turkish', country: 'TR' },
    { code: 'ar', label: 'Arabic', country: 'SA' },
    { code: 'he', label: 'Hebrew', country: 'IL' },
    { code: 'nl', label: 'Dutch', country: 'NL' },
    { code: 'sv', label: 'Swedish', country: 'SE' },
    { code: 'no', label: 'Norwegian', country: 'NO' },
    { code: 'da', label: 'Danish', country: 'DK' },
    { code: 'fi', label: 'Finnish', country: 'FI' },
    { code: 'pl', label: 'Polish', country: 'PL' },
    { code: 'el', label: 'Greek', country: 'GR' },
    { code: 'cs', label: 'Czech', country: 'CZ' },
    { code: 'hu', label: 'Hungarian', country: 'HU' },
    { code: 'ro', label: 'Romanian', country: 'RO' },
    { code: 'uk', label: 'Ukrainian', country: 'UA' },
];

if (languageSelect && languageSelect.options.length === 0) {
    languages.forEach((l) => {
        const opt = document.createElement('option');
        opt.value = l.code;
        opt.textContent = l.label;
        if (l.code === 'en') opt.selected = true;
        languageSelect.appendChild(opt);
    });
}

if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const query = (searchInput?.value || '').trim();
        const lang = languageSelect?.value || 'en';
        if (!query) {
            alert('Please enter a song, artist, or album to search.');
            return;
        }
        // Show loading state
        if (resultsContainer) {
            resultsContainer.innerHTML = '<div class="result-item">Searching for songs...</div>';
        }

        // Search iTunes API for real songs
        const searchItunes = async (searchQuery, country = 'US') => {
            try {
                const response = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(searchQuery)}&media=music&entity=song&limit=10&country=${country}`);
                const data = await response.json();
                return data.results || [];
            } catch (error) {
                console.error('Search error:', error);
                return [];
            }
        };

        // Map language to country via languages list
        const langEntry = languages.find((l) => l.code === lang);
        const country = langEntry?.country || 'US';
        
        searchItunes(query, country).then(tracks => {
            if (resultsContainer) {
                resultsContainer.innerHTML = '';
                
                if (tracks.length === 0) {
                    const empty = document.createElement('div');
                    empty.className = 'result-item';
                    empty.textContent = 'No songs found. Try a different search term.';
                    resultsContainer.appendChild(empty);
                } else {
                    // Pause others when one plays
                    const audios = [];
                    tracks.forEach((track) => {
                        const row = document.createElement('div');
                        row.className = 'result-item';
                        
                        const meta = document.createElement('div');
                        meta.innerHTML = `
                            <strong>${track.trackName}</strong> — ${track.artistName}
                            <div class="result-meta">
                                Album: ${track.collectionName} • ${Math.floor(track.trackTimeMillis / 60000)}:${String(Math.floor((track.trackTimeMillis % 60000) / 1000)).padStart(2, '0')}
                            </div>
                        `;
                        
                        const player = document.createElement('div');
                        player.className = 'mini-player';
                        
                        if (track.previewUrl) {
                            const audio = document.createElement('audio');
                            audio.controls = true;
                            audio.preload = 'none';
                            audio.src = track.previewUrl;
                            audios.push(audio);
                            player.appendChild(audio);
                        } else {
                            player.innerHTML = '<span style="color: var(--muted); font-size: 12px;">No preview available</span>';
                        }
                        // Add Full song button (opens in-page modal YouTube embed)
                        const fullBtn = document.createElement('button');
                        fullBtn.type = 'button';
                        fullBtn.className = 'btn ghost small';
                        fullBtn.style.marginLeft = '8px';
                        fullBtn.textContent = 'Full song';
                        fullBtn.addEventListener('click', () => {
                            // Pause any preview
                            audios.forEach((a) => a.pause());
                            openPlayerModal(`${track.trackName} ${track.artistName}`);
                        });
                        player.appendChild(fullBtn);

                        // Favorite button
                        const favBtn = document.createElement('button');
                        favBtn.type = 'button';
                        favBtn.className = 'fav-btn';
                        favBtn.textContent = '❤';
                        favBtn.addEventListener('click', () => {
                            toggleFavorite(track);
                            // Visual feedback
                            favBtn.classList.toggle('active', isFavorite(track));
                            renderFavorites();
                        });
                        player.appendChild(favBtn);
                        
                        row.appendChild(meta);
                        row.appendChild(player);
                        resultsContainer.appendChild(row);
                    });

                    // Ensure only one audio plays at a time
                    audios.forEach((a) => {
                        a.addEventListener('play', () => {
                            audios.forEach((b) => {
                                if (b !== a) b.pause();
                            });
                        });
                    });
                }
            }
        });
    });
}

// Disable JS smooth scroll so anchors jump instantly
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
        // Allow default jump (no preventDefault)
    });
});

// Active nav highlighting on scroll
const sections = Array.from(document.querySelectorAll('section[id]'));
const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
const navSignin = document.getElementById('nav-signin');
const navSignup = document.getElementById('nav-signup');
const navPremium = document.getElementById('nav-premium');
const navProfile = document.getElementById('nav-profile');
const profileNameEl = document.getElementById('profile-name');
const profileAvatarEl = document.getElementById('profile-avatar');

const setActive = (id) => {
    navLinks.forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
    });
};

const observer = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                setActive(entry.target.id);
            }
        });
    },
    { root: null, rootMargin: '0px 0px -60% 0px', threshold: 0.2 }
);

sections.forEach((sec) => observer.observe(sec));

// Feature cards click toggle for extra interaction
document.querySelectorAll('.card').forEach((card) => {
    card.addEventListener('click', () => {
        card.classList.toggle('active');
    });
});

// Contact form basic client-side validation
const contactForm = document.getElementById('contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('name');
        const email = document.getElementById('email');
        const message = document.getElementById('message');
        if (name.value && email.validity.valid && message.value) {
            alert('Thanks! Your message has been sent.');
            contactForm.reset();
        } else {
            alert('Please fill out all fields with a valid email.');
        }
    });
}

// Premium trial activation -> redirect to home
const trialBtn = document.getElementById('trial-start');
if (trialBtn) {
    trialBtn.addEventListener('click', (e) => {
        e.preventDefault();
        alert('30-day Premium trial activated! Enjoy ad-free, offline, and lossless audio.');
        window.location.href = 'index.html#home';
    });
}

// Modal player controls (YouTube embed via search)
const modal = document.getElementById('player-modal');
const modalClose = document.getElementById('modal-close');
const ytFrame = document.getElementById('yt-player');

function openPlayerModal(searchQuery) {
    if (!modal || !ytFrame) return;
    const embedUrl = `https://www.youtube.com/embed?autoplay=1&rel=0&modestbranding=1&color=white&listType=search&list=${encodeURIComponent(searchQuery)}`;
    ytFrame.src = embedUrl;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
}

function closePlayerModal() {
    if (!modal || !ytFrame) return;
    ytFrame.src = '';
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
}

if (modalClose) {
    modalClose.addEventListener('click', closePlayerModal);
}

if (modal) {
    modal.addEventListener('click', (e) => {
        if (e.target && (e.target.hasAttribute('data-close') || e.target === modal)) {
            closePlayerModal();
        }
    });
}

// Favorites management (localStorage)
const FAVORITES_KEY = 'windfly_favorites_v1';

function loadFavorites() {
    try {
        const raw = localStorage.getItem(FAVORITES_KEY);
        if (!raw) return [];
        return JSON.parse(raw);
    } catch {
        return [];
    }
}

function saveFavorites(favs) {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favs));
}

function trackId(t) {
    return String(t.trackId || `${t.artistName}-${t.trackName}`);
}

function isFavorite(t) {
    const favs = loadFavorites();
    const id = trackId(t);
    return favs.some((f) => trackId(f) === id);
}

function toggleFavorite(t) {
    const favs = loadFavorites();
    const id = trackId(t);
    const exists = favs.findIndex((f) => trackId(f) === id);
    if (exists >= 0) {
        favs.splice(exists, 1);
    } else {
        // Store minimal info for rendering/playback
        favs.push({
            trackId: t.trackId,
            trackName: t.trackName,
            artistName: t.artistName,
            collectionName: t.collectionName,
            previewUrl: t.previewUrl,
            trackTimeMillis: t.trackTimeMillis
        });
    }
    saveFavorites(favs);
}

function renderFavorites() {
    if (!favoritesListEl) return;
    const favs = loadFavorites();
    favoritesListEl.innerHTML = '';
    if (favs.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'card';
        empty.textContent = 'No favorites yet. Click ❤ on a song to add it.';
        favoritesListEl.appendChild(empty);
        return;
    }
    // Single-audio behavior within favorites too
    const audios = [];
    favs.forEach((t) => {
        const card = document.createElement('div');
        card.className = 'card';
        const title = document.createElement('h3');
        title.textContent = `${t.trackName} — ${t.artistName}`;
        const meta = document.createElement('p');
        meta.textContent = `Album: ${t.collectionName} • ${Math.floor(t.trackTimeMillis / 60000)}:${String(Math.floor((t.trackTimeMillis % 60000) / 1000)).padStart(2, '0')}`;
        const player = document.createElement('div');
        player.className = 'mini-player';
        if (t.previewUrl) {
            const audio = document.createElement('audio');
            audio.controls = true;
            audio.preload = 'none';
            audio.src = t.previewUrl;
            audios.push(audio);
            player.appendChild(audio);
        }
        const actions = document.createElement('div');
        actions.className = 'hero-actions';
        const fullBtn = document.createElement('button');
        fullBtn.type = 'button';
        fullBtn.className = 'btn ghost small';
        fullBtn.textContent = 'Full song';
        fullBtn.addEventListener('click', () => {
            audios.forEach((a) => a.pause());
            openPlayerModal(`${t.trackName} ${t.artistName}`);
        });
        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'btn small';
        removeBtn.textContent = 'Remove';
        removeBtn.addEventListener('click', () => {
            toggleFavorite(t);
            renderFavorites();
        });
        actions.appendChild(fullBtn);
        actions.appendChild(removeBtn);
        card.appendChild(title);
        card.appendChild(meta);
        card.appendChild(player);
        card.appendChild(actions);
        favoritesListEl.appendChild(card);
    });
    audios.forEach((a) => {
        a.addEventListener('play', () => {
            audios.forEach((b) => {
                if (b !== a) b.pause();
            });
        });
    });
}

// Initial favorites render
renderFavorites();

// Auth visibility
function getUser() {
    try {
        const raw = localStorage.getItem('windfly_user');
        return raw ? JSON.parse(raw) : null;
    } catch { return null; }
}

function renderAuth() {
    const user = getUser();
    if (user) {
        if (navSignin) navSignin.style.display = 'none';
        if (navSignup) navSignup.style.display = 'none';
        if (navPremium) navPremium.style.display = '';
        if (navProfile) navProfile.style.display = '';
        if (profileNameEl) profileNameEl.textContent = user.name || 'User';
        if (profileAvatarEl) profileAvatarEl.textContent = (user.name || 'U').charAt(0).toUpperCase();
    } else {
        if (navSignin) navSignin.style.display = '';
        if (navSignup) navSignup.style.display = '';
        if (navPremium) navPremium.style.display = '';
        if (navProfile) navProfile.style.display = 'none';
    }
}

renderAuth();
