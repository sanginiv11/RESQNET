# RESQNET — Rule-Based Emergency Response System

**Public simulation only.** Request and responder data are publicly readable. Use fictional inputs only. No actual dispatch occurs. Back up any local database before updating. Set `RESQNET_DB` to use a separate database path.

> A real-time emergency response web application that lets users report emergencies, view nearby services on a live map, and receive keyword-prioritized dispatch with ETA tracking.

---

## 🌐 Live Deployment

| Service | URL |
|---------|-----|
| 🖥️ Frontend (Netlify) | [https://resqnetapp.netlify.app](https://resqnetapp.netlify.app) |
| ⚙️ Backend API (Render) | [https://resqnet-mktu.onrender.com](https://resqnet-mktu.onrender.com) |

---

## Response map

Netlify deploy previews use in-memory reports and illustrative services. Refreshing clears preview reports. Production uses the shared Flask API.

![RESQNET desktop with animated city artwork, incident form and Leaflet map](docs/response-map.png)

[Mobile map](docs/mobile-map.png) · [Mobile report form](docs/mobile-form.png)

1. Choose an incident type and select a point on the map. The location field also accepts a place name, coordinates or a one-time GPS reading.
2. Open **Nearby services** to search OpenStreetMap around the selected point. The initial markers are fictional examples. Real map listings can be incomplete and do not indicate availability.
3. Enter fictional details and review the exact location before sharing. The optional alias defaults to Demo user. The API stores the location, alias and description in a public feed.
4. Open **Requests** to search by incident, alias or ID and filter by priority. Select **View on map** to see the incident and any assigned simulated responder. The dashed line connects two points and does not represent a driving route.

Only the phone links in **Contacts** open real Indian emergency numbers. Do not call them to test this app. The simulation timer does not indicate actual arrival.

## 📸 Features

- 🆘 **Submit Emergency Requests** — Report Medical, Fire, Flood, Earthquake, Accident, Drowning, and more
- 🤖 **Keyword Priority Engine** — Automatically classifies requests as CRITICAL, HIGH, or MEDIUM based on description keywords
- 📍 **GPS Location Detection** — One-click location capture using the browser's Geolocation API
- 🔍 **Location Name Search** — Search any address or place name (powered by OpenStreetMap Nominatim, no API key needed)
- 🗺️ **Live Interactive Map** — Real nearby hospitals, fire stations, and police stations pulled from OpenStreetMap
- 🕐 **ETA Tracking** — A simulated countdown in the receipt after submission
- 🚑 **Responder Dispatch** — Simulates an assignment based on emergency type and available service records
- 📊 **Live Dashboard** — Real-time statistics for total, critical, high, and medium priority requests
- 🌙 **Dark / Light Mode** — Toggle between themes
- 📞 **Emergency Contacts** — Quick-access buttons for Police (100), Ambulance (102), Fire Brigade (101), National Emergency (112)

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| React 19 | UI framework |
| Vite 8 | Build tool |
| React Leaflet + Leaflet.js | Interactive maps |
| OpenStreetMap (Nominatim) | Free geocoding (place name → coordinates) |
| Netlify | Hosting & deployment |

### Backend
| Technology | Purpose |
|------------|---------|
| Python 3.10 | Runtime |
| Flask | Web framework |
| Flask-CORS | Cross-origin requests |
| SQLite | Database (requests & responders) |
| Overpass API (OpenStreetMap) | Real nearby services data |
| Gunicorn | Production WSGI server |
| Render | Hosting & deployment |

---

## 📁 Project Structure

```
RESQNET/
├── backend/
│   ├── app.py              # Flask API server
│   ├── requirements.txt    # Python dependencies
│   ├── runtime.txt         # Python version (3.10.13)
│   └── resqnet.db          # Local SQLite database generated on startup
├── frontend/
│   ├── src/
│   │   ├── App.jsx         # Main React application
│   │   ├── City.jsx        # Animated SVG illustration
│   │   ├── MapView.jsx     # Leaflet markers and controls
│   │   ├── Panels.jsx      # Review, contacts, feed and location picker
│   │   ├── services/       # API and location helpers
│   │   ├── App.css         # Styles
│   │   └── main.jsx        # Entry point
│   ├── package.json
│   └── vite.config.js
└── requirements.txt
```

---

## ⚙️ API Endpoints

Base URL: `https://resqnet-mktu.onrender.com`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Health check |
| `POST` | `/request-help` | Submit a new emergency request |
| `GET` | `/requests` | Fetch all emergency requests |
| `GET` | `/responders` | Fetch all active responders |
| `PUT` | `/responders/<id>` | Update a responder's location/status |
| `POST` | `/nearby/hospitals` | Get nearby hospitals for a lat/lng |
| `POST` | `/nearby/fire-stations` | Get nearby fire stations for a lat/lng |
| `POST` | `/nearby/police-stations` | Get nearby police stations for a lat/lng |

### Example — Submit Emergency Request

```json
POST /request-help
Content-Type: application/json

{
  "name": "Sangini",
  "emergencyType": "Medical",
  "description": "Elderly person injured and trapped",
  "lat": 22.7196,
  "lng": 75.8577
}
```

**Response:**
```json
{
  "id": 1,
  "name": "Sangini",
  "emergencyType": "Medical",
  "priority": "CRITICAL",
  "timestamp": "04 Jun 2026, 10:30 AM",
  "eta_minutes": 3
}
```

### Priority Logic

The backend scores each request based on keywords in the description:

| Keywords Found | Priority | ETA |
|----------------|----------|-----|
| 3+ keywords (score ≥ 60) | 🔴 CRITICAL | 3 mins |
| 1–2 keywords (score ≥ 20) | 🟠 HIGH | 5 mins |
| No keywords | 🟡 MEDIUM | 5 mins |

**Trigger keywords:** `trapped`, `injured`, `child`, `elderly`, `critical`, `medical`, `accident`, `severe`

---

## 🚀 Running Locally

### Backend

```bash
cd backend
pip install -r requirements.txt
python app.py
```

Server runs at `http://127.0.0.1:5000`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173`

The Vite dev server uses the local Flask API. Production builds default to Render. To override either URL, copy `frontend/.env.example` to `frontend/.env.local`, edit `VITE_API_URL` and restart Vite.

---

## 🔮 Future Scope

- 🌊 Flood level monitoring via IoT sensors
- 📡 GPS rescue beacons integration
- 🌡️ Environmental monitoring nodes
- 🔔 Automatic disaster alert notifications
- 📱 Mobile app (React Native)
- 🗣️ Voice-based emergency reporting
- 🤝 Multi-agency coordination dashboard

---

## 👩‍💻 Author

**Sangini** — [github.com/sanginiv11](https://github.com/sanginiv11)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
