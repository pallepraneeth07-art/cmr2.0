# AgriSmart 360 – Smart Greenhouse & Cold Chain IoT Platform

**AgriSmart 360** is a production-ready, full-stack agricultural IoT web platform connecting **Smart Greenhouse Automation** and **Smart Cold Chain Monitoring**. Designed for farmers, nursery owners, drivers, cold storage operators, and administrators, it features large tactile controls, voice assistance (Web Speech API), all 22 Indian scheduled languages (with RTL support), live Leaflet GPS tracking, QR & PDF traceability reports, and an Express + Firebase backend with hysteresis-based alert evaluation.

---

## Monorepo Structure

```text
agrismart-360/
├── frontend/               # React (Vite) + Tailwind CSS + Leaflet + Recharts + i18next (Deploy on Vercel)
│   ├── src/
│   │   ├── components/     # Layout, VoiceAssistant, OnboardingWizard, ShipmentMap, KpiCard, StatusBadge
│   │   ├── context/        # AuthContext (RBAC + Demo Mode)
│   │   ├── locales/        # en.json, te.json, hi.json + 22 Indian language registry & RTL support
│   │   ├── pages/          # Welcome, Auth, Dashboard, Greenhouse, Nursery, ColdChain, Reports, Alerts
│   │   └── services/       # API client, Firebase SDK config, static demo fallback
│   ├── vercel.json         # SPA rewrite rules
│   └── .env.example
├── backend/                # Node.js + Express + Firebase Admin SDK + Alert Engine (Deploy on Render)
│   ├── config/             # Firebase Admin initialization
│   ├── controllers/        # Auth, Devices, Greenhouse, ColdChain, Alerts
│   ├── middleware/         # RBAC, Token & ESP32 x-device-key verification
│   ├── routes/             # REST API endpoints
│   ├── services/           # DataStore (Firestore + Demo Seeder), AlertEngine (Hysteresis/Cooldown), Notifications
│   ├── server.js
│   └── .env.example
└── README.md
```

---

## Local Development Setup

### 1. Backend (`backend/`)
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
- The API starts on `http://localhost:5000` with `/health` ready.
- By default (`DEMO_MODE=true`), it seeds realistic farm, nursery, greenhouse, cold-chain shipment, GPS, storage room, and alert records immediately so you can test before wiring Firebase or ESP32 hardware.
- To connect **Firebase Admin**, set `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY` (or `FIREBASE_SERVICE_ACCOUNT_JSON`) in `.env`.

### 2. Frontend (`frontend/`)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
- Open `http://localhost:5173`.
- Set `VITE_API_BASE_URL=http://localhost:5000` and optional `VITE_FIREBASE_*` keys in `frontend/.env`.

---

## Deployment Guide

### Backend on Render
1. Create a **New Web Service** connected to your GitHub repository.
2. Set **Root Directory** to `backend`.
3. **Build Command:** `npm install`
4. **Start Command:** `node server.js`
5. Add Environment Variables in Render:
   - `PORT=10000` (Render sets `PORT` automatically)
   - `FRONTEND_URL=https://your-app.vercel.app`
   - `DEMO_MODE=true` (or `false` once Firebase Admin credentials are added)
   - `IOT_INGEST_SECRET=<strong-random-secret>`
   - `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`
6. Health Check Path: `/health`

### Frontend on Vercel
1. Import the repository into Vercel.
2. Set **Root Directory** to `frontend` and **Framework Preset** to `Vite`.
3. Add Environment Variables in Vercel:
   - `VITE_API_BASE_URL=https://your-backend.onrender.com`
   - `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`
4. `frontend/vercel.json` automatically configures SPA rewrites (`/(.*) -> /index.html`).

---

## Key REST API Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Render health check |
| `POST` | `/api/auth/register` | Create user profile & role mapping |
| `POST` | `/api/devices` | Register ESP32 Greenhouse/Cold Chain device |
| `GET` | `/api/devices` | List authorized devices for authenticated user |
| `GET` | `/api/greenhouse/:id` | Latest greenhouse telemetry & crop recipe |
| `POST` | `/api/greenhouse/readings` | Ingest ESP32 telemetry (supports offline batch array) & run alert engine |
| `POST` | `/api/devices/:id/commands` | Queue authorized actuator command (`PENDING_ACK`) + audit log |
| `POST` | `/api/shipments` | Create cold chain shipment & generate Tracking ID |
| `GET` | `/api/shipments/:id` | Shipment details, telemetry & traceability summary |
| `POST` | `/api/coldchain/readings` | Ingest ESP32 cold chain payload (temp, humidity, ethylene, GPS, battery) |
| `GET` | `/api/shipments/:id/location` | Historical GPS coordinates for Leaflet polyline |
| `GET` | `/api/alerts` | Retrieve alerts for authorized devices |
| `POST` | `/api/alerts/:id/acknowledge` | Acknowledge alert |
