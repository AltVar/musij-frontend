# 🎵 Musij - Music Streaming Platform Frontend

Platform musik streaming modern dengan integrasi 3 Public API untuk pengalaman pengguna yang lengkap.

## 🌐 Live Demo
- **Frontend:** [Deploying to Vercel...]
- **Backend API:** [Deploying to Render...]

## 🎯 API Integrations

### 1. 💳 Stripe Payment API
Gateway pembayaran untuk subscription Premium dengan berbagai paket langganan.

### 2. 🎵 Spotify Web API  
Katalog musik lengkap dengan search, track details, album artwork, dan audio preview.

### 3. 📝 Genius Lyrics API
Informasi lirik, metadata lagu, song artwork, dan annotations.

## ✨ Features

- **Premium Subscription Plans**
  - Individual (Rp 54.990/bulan)
  - Family (Rp 83.990/bulan) 
  - Student (Rp 27.490/bulan)
  - Secure payment dengan Stripe Checkout

- **Music Player**
  - Search lagu dari Spotify catalog
  - Display album cover dan track info
  - Audio preview 30 detik
  - Track metadata (duration, popularity, release date)

- **Lyrics Viewer**
  - Song artwork dari Genius
  - Metadata lengkap (artist, album, release)
  - Song description dan annotations preview
  - Link ke full lyrics di Genius.com

## 🛠️ Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Styling:** Custom CSS dengan Spotify-inspired design
- **APIs:** Stripe, Spotify Web API, Genius
- **Hosting:** Vercel (Frontend) + Render (Backend)

## 📁 Project Structure

```
musij-frontend/
├── index.html       # Main application
├── styles.css       # Styling & responsive design
├── script.js        # Frontend logic & API calls
├── .gitignore       # Git ignore rules
└── README.md        # This file
```

## 🚀 Local Development

### Prerequisites
- Modern web browser (Chrome, Firefox, Edge)
- Backend API running (see [musij-backend](https://github.com/AltVar/musij-backend))

### Run Locally

**Option 1: Simple File Server**
```bash
# Using Python
python -m http.server 5500

# OR using Node.js
npx http-server -p 5500
```

**Option 2: VS Code Live Server**
1. Install "Live Server" extension
2. Right-click `index.html`
3. Select "Open with Live Server"

**Option 3: Direct Browser**
Simply open `index.html` in your browser

> ⚠️ **Note:** For full functionality, backend API must be running

## 🔗 Backend Integration

Frontend connects to backend API at: `http://localhost:3000/api` (local) or deployed URL (production)

**API Endpoints Used:**
- `/api/payment/create-checkout-session` - Stripe payment
- `/api/music/search` - Spotify track search
- `/api/lyrics/search` - Genius lyrics search
- `/api/lyrics/song/:id` - Song details from Genius

## 🎨 Design

UI mengikuti Spotify design system dengan:
- Color scheme: Blue (#2196F3) & White (#FFFFFF)
- Typography: System font stack
- Responsive layout untuk mobile & desktop
- Smooth animations dan transitions

## 📱 Responsive Design

- Desktop: Full layout dengan sidebar
- Tablet: Optimized spacing
- Mobile: Stacked layout, touch-friendly buttons

## 🌐 Deployment (Vercel)

Repository ini siap di-deploy ke Vercel:

1. Push to GitHub (already configured)
2. Import project di [Vercel Dashboard](https://vercel.com)
3. Configure environment (if needed)
4. Deploy!

**Build Settings:**
- Framework Preset: Other
- Build Command: (none - static site)
- Output Directory: `.` (root)

## 🔧 Configuration

Update `API_BASE_URL` di `script.js` sesuai environment:

```javascript
// Local development
const API_BASE_URL = 'http://localhost:3000/api';

// Production
const API_BASE_URL = 'https://your-backend.onrender.com/api';
```

## 📸 Screenshots

### Premium Plans
![Premium](docs/screenshot-premium.png)

### Music Player
![Player](docs/screenshot-player.png)

### Stripe Checkout
![Payment](docs/screenshot-stripe.png)

## 🔗 Related Repositories

- [Backend API](https://github.com/AltVar/musij-backend) - Node.js/Express backend

## 📄 License

Educational project for Teknologi Sistem Terintegrasi course

---

**Developed with ❤️ for UTS TST 2025**
