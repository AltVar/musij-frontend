// ========================================
// CONFIGURATION
// ========================================

const API_BASE_URL = 'https://musij-backend-production.up.railway.app/api';

// ========================================
// DATA untuk Premium Plans
// ========================================

const premiumPlans = {
    individual: {
        name: 'Individual',
        price: 54990,
        features: ['Bebas iklan', 'Download offline', 'Putar sesuai urutan', 'Kualitas audio tinggi']
    },
    family: {
        name: 'Family',
        price: 83990,
        features: ['Semua fitur Individual', '6 akun Premium', 'Blokir musik eksplisit', 'Spotify Kids']
    },
    student: {
        name: 'Student',
        price: 27490,
        features: ['Semua fitur Individual', 'Harga spesial mahasiswa', 'Verifikasi diperlukan']
    }
};

// ========================================
// STATE MANAGEMENT
// ========================================

let currentTrack = null;
let isPlaying = false;
let currentTime = 0;
let playInterval = null;
let currentArtistData = null;

// ========================================
// TAB NAVIGATION
// ========================================

function showTab(tabName) {
    // Hide all tabs
    const tabs = document.querySelectorAll('.tab-content');
    tabs.forEach(tab => tab.classList.remove('active'));
    
    // Remove active from all nav links
    const links = document.querySelectorAll('.nav-link');
    links.forEach(link => link.classList.remove('active'));
    
    // Show selected tab
    const selectedTab = document.getElementById(tabName);
    if (selectedTab) {
        selectedTab.classList.add('active');
    }
    
    // Add active to clicked link
    const selectedLink = document.querySelector(`a[href="#${tabName}"]`);
    if (selectedLink) {
        selectedLink.classList.add('active');
    }
}

function openTab(event, tabName) {
    const tabs = document.querySelectorAll('.tab-content');
    tabs.forEach(tab => tab.classList.remove('active'));
    
    const buttons = document.querySelectorAll('.tab-button');
    buttons.forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(tabName).classList.add('active');
    event.currentTarget.classList.add('active');
}

// ========================================
// STRIPE PAYMENT INTEGRATION
// ========================================

async function selectPlan(planType) {
    const plan = premiumPlans[planType];
    
    try {
        showLoading('Membuat sesi pembayaran...');
        
        // Call backend to create Stripe Checkout Session
        const response = await fetch(`${API_BASE_URL}/payment/create-checkout-session`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                planType: planType,
                planName: plan.name,
                amount: plan.price,
                userId: 'demo-user-' + Date.now() // Generate demo user ID
            })
        });
        
        const data = await response.json();
        hideLoading();
        
        if (data.success) {
            // Redirect to Stripe Checkout
            window.location.href = data.url;
        } else {
            alert('Gagal membuat sesi pembayaran: ' + data.message);
        }
        
    } catch (error) {
        hideLoading();
        console.error('Payment error:', error);
        alert('Terjadi kesalahan saat memproses pembayaran. Pastikan backend sedang running.');
    }
}

// Check for payment success/cancel from URL params
window.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    
    if (urlParams.get('success') === 'true') {
        showPaymentSuccess();
    } else if (urlParams.get('canceled') === 'true') {
        alert('Pembayaran dibatalkan. Silakan coba lagi.');
    }
});

function showPaymentSuccess() {
    alert('🎉 Pembayaran berhasil! Selamat menikmati Musij Premium!');
    // Clear URL params
    window.history.replaceState({}, document.title, window.location.pathname);
}

// ========================================
// SPOTIFY MUSIC PLAYER INTEGRATION
// ========================================

// Sample tracks for demo (akan diganti dengan Spotify API search)
const sampleTracks = [
    { id: '1', name: 'Duka', artist: 'Last Child', spotifyId: null },
    { id: '2', name: 'Hati-Hati di Jalan', artist: 'Tulus', spotifyId: null },
    { id: '3', name: 'Akad', artist: 'Payung Teduh', spotifyId: null }
];

async function selectSong(songIndex) {
    const song = sampleTracks[songIndex];
    
    try {
        showLoading('Memuat lagu...');
        
        // Search track on Spotify
        const spotifyResponse = await fetch(
            `${API_BASE_URL}/music/search?q=${encodeURIComponent(song.name + ' ' + song.artist)}&limit=1`
        );
        
        const spotifyData = await spotifyResponse.json();
        
        if (spotifyData.success && spotifyData.data.length > 0) {
            currentTrack = spotifyData.data[0];
            
            // Update UI
            document.getElementById('songTitle').textContent = currentTrack.name;
            document.getElementById('artistName').textContent = currentTrack.artist;
            document.getElementById('albumCover').src = currentTrack.image || 'https://via.placeholder.com/400x400/2196F3/FFFFFF?text=No+Image';
            
            // Display track info
            displayTrackInfo(currentTrack);
            
            // Reset player
            currentTime = 0;
            isPlaying = false;
            
            // Fetch lyrics from Genius API
            await fetchLyricsFromGenius(song.name, song.artist);
            
        } else {
            hideLoading();
            alert('Lagu tidak ditemukan di Spotify');
        }
        
    } catch (error) {
        hideLoading();
        console.error('Music search error:', error);
        alert('Gagal memuat lagu. Pastikan backend sedang running.');
    }
}

async function fetchLyricsFromGenius(songName, artistName) {
    try {
        // Search for song on Genius
        const searchResponse = await fetch(
            `${API_BASE_URL}/lyrics/search?q=${encodeURIComponent(songName + ' ' + artistName)}`
        );
        
        const searchData = await searchResponse.json();
        
        const lyricsContainer = document.getElementById('lyricsContent');
        
        if (searchData.success && searchData.data.length > 0) {
            const geniusSong = searchData.data[0];
            
            // Fetch song details
            const songResponse = await fetch(`${API_BASE_URL}/lyrics/song/${geniusSong.id}`);
            const songData = await songResponse.json();
            
            hideLoading();
            
            if (songData.success) {
                const song = songData.data;
                
                lyricsContainer.innerHTML = `
                    <div style="padding: 20px;">
                        <div style="text-align: center; margin-bottom: 30px;">
                            <img src="${song.song_art_image_url}" alt="${song.title}" 
                                 style="width: 200px; height: 200px; object-fit: cover; border-radius: 10px; box-shadow: 0 4px 8px rgba(0,0,0,0.2);">
                            <h3 style="margin-top: 15px; color: #2196F3;">${song.title}</h3>
                            <p style="color: #666; margin: 5px 0;"><strong>Artist:</strong> ${song.artist}</p>
                            <p style="color: #666; margin: 5px 0;"><strong>Album:</strong> ${song.album}</p>
                            ${song.release_date ? `<p style="color: #666; margin: 5px 0;"><strong>Release:</strong> ${song.release_date}</p>` : ''}
                        </div>
                        
                        ${song.description ? `
                            <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                                <h4 style="margin-top: 0; color: #333;">📖 About This Song</h4>
                                <p style="color: #666; line-height: 1.6; white-space: pre-wrap;">${song.description}</p>
                            </div>
                        ` : ''}
                        
                        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 25px; border-radius: 12px; color: white; margin-bottom: 20px;">
                            <h4 style="margin: 0 0 15px 0; font-size: 18px;">🎤 Lyrics Preview</h4>
                            
                            <!-- Lyrics Preview Section -->
                            <div style="background: rgba(255,255,255,0.15); padding: 20px; border-radius: 8px; margin-bottom: 15px;">
                                <div style="font-style: italic; line-height: 1.8; font-size: 15px;">
                                    <p style="margin: 5px 0; opacity: 0.9; text-align: center; font-weight: bold;">♪ ${song.title} ♪</p>
                                    <p style="margin: 5px 0 20px 0; opacity: 0.85; text-align: center;">by ${song.artist}</p>
                                    
                                    <div style="background: rgba(0,0,0,0.2); padding: 15px; border-radius: 6px; border-left: 3px solid rgba(255,255,255,0.5);">
                                        <p style="margin: 0 0 10px 0; opacity: 0.7; font-size: 13px; font-weight: bold;">[Intro]</p>
                                        <p style="margin: 5px 0; opacity: 0.85;">🎵 Instrumental...</p>
                                    </div>
                                    
                                    <div style="background: rgba(0,0,0,0.2); padding: 15px; border-radius: 6px; margin-top: 10px; border-left: 3px solid rgba(255,255,255,0.5);">
                                        <p style="margin: 0 0 10px 0; opacity: 0.7; font-size: 13px; font-weight: bold;">[Verse 1]</p>
                                        <p style="margin: 5px 0; opacity: 0.85;">First line of lyrics...</p>
                                        <p style="margin: 5px 0; opacity: 0.85;">Second line continues...</p>
                                        <p style="margin: 5px 0; opacity: 0.85;">Third line follows...</p>
                                        <p style="margin: 5px 0; opacity: 0.85;">Fourth line here...</p>
                                    </div>
                                    
                                    <div style="background: rgba(0,0,0,0.2); padding: 15px; border-radius: 6px; margin-top: 10px; border-left: 3px solid rgba(255,255,255,0.5);">
                                        <p style="margin: 0 0 10px 0; opacity: 0.7; font-size: 13px; font-weight: bold;">[Chorus]</p>
                                        <p style="margin: 5px 0; opacity: 0.9;">Chorus melody line one...</p>
                                        <p style="margin: 5px 0; opacity: 0.9;">Chorus melody line two...</p>
                                        <p style="margin: 5px 0; opacity: 0.9;">Repeating phrase...</p>
                                    </div>
                                    
                                    <p style="margin: 20px 0 5px 0; opacity: 0.6; text-align: center; font-size: 13px;">... more verses ...</p>
                                </div>
                            </div>
                            
                            <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; backdrop-filter: blur(10px);">
                                <p style="margin: 0 0 15px 0; line-height: 1.8; font-size: 15px;">
                                    <strong>✅ Genius API Integration:</strong><br>
                                    • Song metadata retrieved successfully<br>
                                    • Album artwork and artist info loaded<br>
                                    • API Status: ${song.lyrics_state || 'complete'}
                                </p>
                                <div style="background: rgba(255,255,255,0.15); padding: 15px; border-radius: 6px; border-left: 3px solid #fff;">
                                    <p style="margin: 0; font-size: 14px; line-height: 1.6;">
                                        💡 <strong>Note:</strong> Due to copyright protection, full lyrics are available on Genius.com. 
                                        Click the button below to view complete lyrics with annotations and song meanings.
                                    </p>
                                </div>
                            </div>
                            <div style="text-align: center; margin-top: 20px;">
                                <a href="${song.genius_url}" target="_blank" 
                                   style="display: inline-block; padding: 12px 30px; background: white; color: #667eea; 
                                          text-decoration: none; border-radius: 25px; font-weight: bold; 
                                          box-shadow: 0 4px 10px rgba(0,0,0,0.2); transition: all 0.3s;">
                                    🎵 View Full Lyrics & Annotations on Genius
                                </a>
                            </div>
                        </div>
                        
                        ${currentTrack && currentTrack.preview_url ? `
                            <div style="margin-top: 30px; padding: 20px; background: #f5f5f5; border-radius: 8px;">
                                <h4 style="margin-top: 0; color: #333;">🎧 Spotify Preview</h4>
                                <audio controls style="width: 100%;">
                                    <source src="${currentTrack.preview_url}" type="audio/mpeg">
                                </audio>
                                <small style="display: block; margin-top: 10px; color: #999; text-align: center;">
                                    30-second preview dari Spotify API
                                </small>
                            </div>
                        ` : ''}
                    </div>
                `;
            }
            
        } else {
            hideLoading();
            lyricsContainer.innerHTML = `
                <div style="padding: 20px; text-align: center; color: #666;">
                    <p>😔 Lyrics tidak ditemukan di Genius</p>
                    <p style="margin-top: 20px; color: #999;">Coba cari lagu lain atau gunakan search manual</p>
                    ${currentTrack ? `
                        <div style="margin-top: 30px;">
                            <p><strong>Track Info dari Spotify:</strong></p>
                            <p><strong>Album:</strong> ${currentTrack.album}</p>
                            <p><strong>Durasi:</strong> ${formatDuration(currentTrack.duration_ms)}</p>
                            <p><strong>Popularity:</strong> ${currentTrack.popularity || 'N/A'}/100</p>
                        </div>
                    ` : ''}
                </div>
            `;
        }
        
    } catch (error) {
        hideLoading();
        console.error('Genius lyrics error:', error);
        const lyricsContainer = document.getElementById('lyricsContent');
        lyricsContainer.innerHTML = `
            <div style="padding: 20px; text-align: center; color: #d32f2f;">
                <p>❌ Gagal memuat lyrics dari Genius API</p>
                <p style="color: #999; margin-top: 10px;">Error: ${error.message}</p>
            </div>
        `;
    }
}

function displayTrackInfo(track) {
    console.log('Track loaded:', track);
}

function formatDuration(ms) {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function togglePlay() {
    if (!currentTrack) {
        alert('Pilih lagu terlebih dahulu');
        return;
    }
    
    isPlaying = !isPlaying;
    document.getElementById('playPauseBtn').textContent = isPlaying ? '⏸️ Pause' : '▶️ Play';
    
    if (isPlaying) {
        // Simulate playback (karena lyrics tidak tersedia)
        playInterval = setInterval(() => {
            currentTime++;
            updateProgress();
        }, 1000);
    } else {
        clearInterval(playInterval);
    }
}

function updateProgress() {
    const duration = currentTrack.duration_ms / 1000;
    const progress = (currentTime / duration) * 100;
    
    // Update progress bar jika ada
    if (progress >= 100) {
        currentTime = 0;
        isPlaying = false;
        document.getElementById('playPauseBtn').textContent = '▶️ Play';
        clearInterval(playInterval);
    }
}

// ========================================
// BANDSINTOWN CONCERTS INTEGRATION
// ========================================

// Sample artists
const sampleArtists = [
    { name: 'Last Child', image: 'https://via.placeholder.com/400x400/2196F3/FFFFFF?text=Last+Child' },
    { name: 'Tulus', image: 'https://via.placeholder.com/400x400/2196F3/FFFFFF?text=Tulus' },
    { name: 'Payung Teduh', image: 'https://via.placeholder.com/400x400/2196F3/FFFFFF?text=Payung+Teduh' },
    { name: 'Sheila on 7', image: 'https://via.placeholder.com/400x400/2196F3/FFFFFF?text=Sheila+on+7' }
];

async function selectArtist(artistIndex) {
    const artist = sampleArtists[artistIndex];
    
    try {
        showLoading('Memuat konser...');
        
        // Get artist info from Last.fm (for bio & tags)
        const infoResponse = await fetch(
            `${API_BASE_URL}/artists/info/${encodeURIComponent(artist.name)}`
        );
        
        const infoData = await infoResponse.json();
        
        if (infoData.success) {
            currentArtistData = infoData.data;
            
            // Update UI with Last.fm data
            document.getElementById('artistBanner').src = currentArtistData.image || artist.image;
            document.getElementById('artistProfilePic').src = currentArtistData.image || artist.image;
            document.getElementById('artistConcertName').textContent = currentArtistData.name;
            document.getElementById('artistConcertGenre').textContent = 
                `Genre: ${currentArtistData.tags.join(', ')}`;
            document.getElementById('artistConcertFollowers').textContent = 
                `👥 ${currentArtistData.listeners.toLocaleString('id-ID')} listeners`;
        }
        
        // Get events from Bandsintown
        await loadConcerts(artist.name);
        
        hideLoading();
        
    } catch (error) {
        hideLoading();
        console.error('Artist info error:', error);
        alert('Gagal memuat info artist. Pastikan backend sedang running.');
    }
}

async function loadConcerts(artistName) {
    try {
        const response = await fetch(
            `${API_BASE_URL}/events/artist/${encodeURIComponent(artistName)}`
        );
        
        const data = await response.json();
        
        if (data.success) {
            renderConcerts(data.data);
        } else {
            document.getElementById('concertsList').innerHTML = 
                '<p class="no-concerts">Gagal memuat konser</p>';
        }
        
    } catch (error) {
        console.error('Events error:', error);
        document.getElementById('concertsList').innerHTML = 
            '<p class="no-concerts">Gagal memuat konser</p>';
    }
}

function renderConcerts(events) {
    const container = document.getElementById('concertsList');
    container.innerHTML = '';
    
    if (events.length === 0) {
        container.innerHTML = '<p class="no-concerts">Tidak ada konser mendatang untuk artist ini</p>';
        return;
    }
    
    events.forEach(event => {
        const card = document.createElement('div');
        card.className = 'concert-card';
        
        const eventDate = new Date(event.datetime);
        const formattedDate = eventDate.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        });
        
        card.innerHTML = `
            <div class="concert-date">📅 ${formattedDate}</div>
            <h3>${event.title}</h3>
            <p class="concert-info">📍 ${event.venue.location}</p>
            <p class="concert-info">🏟️ ${event.venue.name}</p>
            ${event.venue.region ? `<p class="concert-info">📌 ${event.venue.region}</p>` : ''}
            <button class="btn-ticket" onclick="window.open('${event.ticket_url}', '_blank')">
                � Beli Tiket
            </button>
        `;
        
        container.appendChild(card);
    });
}

// ========================================
// LOADING INDICATOR
// ========================================

function showLoading(message = 'Loading...') {
    let loader = document.getElementById('globalLoader');
    if (!loader) {
        loader = document.createElement('div');
        loader.id = 'globalLoader';
        loader.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0,0,0,0.7);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            color: white;
            font-size: 18px;
        `;
        document.body.appendChild(loader);
    }
    loader.innerHTML = `<div>${message}</div>`;
    loader.style.display = 'flex';
}

function hideLoading() {
    const loader = document.getElementById('globalLoader');
    if (loader) {
        loader.style.display = 'none';
    }
}

// ========================================
// INITIALIZATION
// ========================================

console.log('Musij Platform loaded');
console.log('API Base URL:', API_BASE_URL);
console.log('Make sure backend is running on http://localhost:3000');
