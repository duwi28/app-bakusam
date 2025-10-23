# Ojek Online Application

Aplikasi ojek online lengkap dengan fitur-fitur modern untuk driver, penumpang, dan admin.

## 🚀 Fitur Utama

### Driver App
- ✅ Login/Register dengan verifikasi
- ✅ Dashboard pendapatan real-time
- ✅ Mode online/offline
- ✅ Menerima order dengan notifikasi push
- ✅ GPS tracking dan navigasi
- ✅ Chat dengan penumpang
- ✅ Riwayat perjalanan
- ✅ Rating dan review

### Passenger App
- ✅ Register/Login
- ✅ Pemesanan ojek dengan map
- ✅ Estimasi waktu dan biaya
- ✅ Real-time tracking driver
- ✅ Multiple payment methods
- ✅ Chat dengan driver
- ✅ Riwayat perjalanan
- ✅ Rating driver

### Admin Dashboard
- ✅ Manajemen driver dan penumpang
- ✅ Monitoring order real-time
- ✅ Laporan keuangan
- ✅ Manajemen tarif dan zona
- ✅ Analytics dan statistik
- ✅ Push notification management
- ✅ Support ticket system

## 🛠️ Teknologi yang Digunakan

### Backend
- **Node.js** dengan Express.js
- **Socket.io** untuk real-time communication
- **JWT** untuk authentication
- **Multer** untuk file upload
- **Bcrypt** untuk password hashing

### Database
- **Supabase** (PostgreSQL) untuk database utama
- **Redis** untuk caching dan session

### Frontend
- **React Native** untuk mobile apps
- **React.js** dengan TypeScript untuk admin dashboard
- **Expo** untuk React Native development

### Payment Gateway
- **Midtrans** untuk payment processing
- **GoPay, OVO, DANA** integration

### Maps & Location
- **Google Maps API** untuk mapping
- **Geolocation API** untuk tracking

## 📁 Struktur Project

```
ojek-online-app/
├── backend/                 # Backend API Server
│   ├── src/
│   │   ├── controllers/     # API Controllers
│   │   ├── models/         # Database Models
│   │   ├── routes/         # API Routes
│   │   ├── middleware/     # Custom Middleware
│   │   ├── services/       # Business Logic
│   │   └── utils/          # Utility Functions
│   ├── config/             # Configuration files
│   └── uploads/            # File uploads
├── admin-dashboard/        # Admin Web Dashboard
│   ├── src/
│   │   ├── components/     # React Components
│   │   ├── pages/         # Page Components
│   │   ├── services/      # API Services
│   │   └── utils/         # Utility Functions
├── driver-app/            # Driver Mobile App
│   ├── src/
│   │   ├── screens/       # App Screens
│   │   ├── components/    # Reusable Components
│   │   ├── services/      # API Services
│   │   └── navigation/    # Navigation Setup
├── passenger-app/         # Passenger Mobile App
│   ├── src/
│   │   ├── screens/       # App Screens
│   │   ├── components/    # Reusable Components
│   │   ├── services/      # API Services
│   │   └── navigation/    # Navigation Setup
├── shared/                # Shared utilities
└── docs/                  # Documentation
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm atau yarn
- Supabase account
- Google Maps API key
- Midtrans account (untuk payment)

### Installation

1. **Clone dan install dependencies:**
```bash
git clone <repository-url>
cd ojek-online-app
npm run install:all
```

2. **Setup Environment Variables:**
```bash
# Backend
cp backend/.env.example backend/.env
# Edit backend/.env dengan konfigurasi Anda

# Admin Dashboard
cp admin-dashboard/.env.example admin-dashboard/.env.local
# Edit admin-dashboard/.env.local

# Mobile Apps
cp driver-app/.env.example driver-app/.env
cp passenger-app/.env.example passenger-app/.env
```

3. **Setup Database:**
- Buat project di Supabase
- Import SQL schema dari `docs/database-schema.sql`
- Update database URL di environment variables

4. **Run Development:**
```bash
# Run backend dan admin dashboard
npm run dev

# Run mobile apps (di terminal terpisah)
cd driver-app && npm start
cd passenger-app && npm start
```

## 🌐 Deployment

### VPS Deployment
1. **Setup VPS** (Ubuntu 20.04+)
2. **Install Docker dan Docker Compose**
3. **Deploy dengan Docker:**
```bash
docker-compose up -d
```

### Environment Variables untuk Production
```env
NODE_ENV=production
PORT=3000
DATABASE_URL=your_supabase_url
JWT_SECRET=your_jwt_secret
GOOGLE_MAPS_API_KEY=your_google_maps_key
MIDTRANS_SERVER_KEY=your_midtrans_key
```

## 📱 Mobile App Setup

### Driver App
```bash
cd driver-app
npm install
npx expo start
```

### Passenger App
```bash
cd passenger-app
npm install
npx expo start
```

## 🔧 API Documentation

API endpoints tersedia di `/docs/api-endpoints.md`

## 📊 Monitoring

- **Real-time monitoring** dengan Socket.io
- **Error tracking** dengan Sentry
- **Analytics** dengan Google Analytics
- **Performance monitoring** dengan New Relic

## 🔒 Security Features

- JWT Authentication
- Password hashing dengan bcrypt
- Rate limiting
- CORS protection
- Input validation
- SQL injection protection

## 📞 Support

Untuk pertanyaan atau bantuan, silakan buka issue di repository ini.

## 📄 License

MIT License - lihat file LICENSE untuk detail.


