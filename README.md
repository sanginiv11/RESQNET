# RESQNET

A map-based emergency response simulator built with React, Leaflet and Flask. Choose a location, report a fictional incident and see how the simulation assigns priority and displays a responder.

[Open the live demo](https://resqnetapp.netlify.app/) · [Check API health](https://resqnet-mktu.onrender.com/) · [Run locally](#run-locally) · [Explore the API](#api-reference)

> [!WARNING]
> **Simulation only.** Reports never dispatch emergency services. The live demo shares your alias, description and exact coordinates through a public feed. Use fictional details and a map pin away from your actual location. The phone links in **Contacts** open real Indian emergency numbers. Only use them in a genuine emergency.

![Desktop view of the RESQNET incident form and Leaflet map centered on Pune](docs/response-map.png)

## Try a scenario

1. Select **Medical**. On a phone, open **Request assistance** first.
2. Choose **Pick on map** and select a fictional location. You can also search by place, type coordinates or explicitly request a GPS reading.
3. Enter `An injured child is trapped in a simulation exercise.` Select **Review request** to check the coordinates and wording before sharing.
4. Submit the demo report. The receipt shows a request ID, priority and simulated countdown. This example matches three keywords and receives **Critical** priority.
5. Open **Requests**, search for the ID and select **View on map**. A dashed line connects the incident to an assigned simulated responder when one exists. It represents a straight line, not a driving route.

<details>
<summary><strong>Mobile screenshots</strong></summary>

<p align="center">
  <img src="docs/mobile-map.png" width="42%" alt="Mobile response map with service filters and a request assistance button">
  <img src="docs/mobile-form.png" width="42%" alt="Mobile incident form with animated city illustration and location picker">
</p>

</details>

## How the simulation works

**Map and navigation.** Leaflet renders [OpenStreetMap](https://www.openstreetmap.org/copyright) tiles. The map starts in Pune with illustrative markers. Filter hospitals, fire stations or police stations, or open **Nearby services** to see a distance-sorted list. The animated city, heartbeat and location signal respect reduced-motion preferences. The theme toggle saves your choice in the browser.

**Service lookup.** On the live site, select **Find OpenStreetMap services** to query mapped facilities within 5 km of the selected point. Flask sorts nearby matches from Overpass and returns up to ten per category. If the lookup fails, the API may return examples marked `sample: true`. The interface excludes these from mapped results and labels demo markers separately. A working street map does not guarantee that facility lookup is available. Locations and distances cannot establish staffing, capacity or response time.

**Priority and timing.** The Flask API checks the description for eight case-insensitive substrings. Each distinct match contributes 20 points, even if the word appears several times.

| Matches | Priority | Simulated ETA |
| --- | --- | --- |
| 0 | Medium | 5 minutes |
| 1–2 | High | 5 minutes |
| 3 or more | Critical | 3 minutes |

The keywords are `trapped`, `injured`, `child`, `elderly`, `critical`, `medical`, `accident` and `severe`. The rules cannot interpret context or negation. The countdown is a preset timer and does not confirm arrival.

**Report storage.** The production frontend calls the Flask API on Render. SQLite stores reports and simulated responder records. The browser refreshes the shared feed about every 20 seconds. Data may disappear after a restart or redeployment if the database is on ephemeral storage. Default Netlify deploy previews keep reports in memory in the current tab and use illustrative services. Refreshing a preview clears those reports.

## Run locally

Use Python 3.10 or newer, Node.js 22.12 or newer and npm. Clone the repository and run each service in a separate terminal.

```sh
git clone https://github.com/sanginiv11/RESQNET.git
cd RESQNET
```

### Flask API

From the repository root, start the API at http://127.0.0.1:5000.

```sh
cd backend
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python app.py
```

On Windows PowerShell, activate the environment with `.venv\Scripts\Activate.ps1`. Flask creates `resqnet.db` on startup. Set `RESQNET_DB` before launch to choose another writable database path.

### React frontend

From the repository root in a second terminal, start Vite at http://localhost:5173.

```sh
cd frontend
npm ci
npm run dev -- --port 5173 --strictPort
```

Development uses the local API by default. To change it, copy [frontend/.env.example](frontend/.env.example) to `frontend/.env.local`, set `VITE_API_URL` and restart Vite. The API must allow the frontend origin. A custom API URL overrides preview isolation.

### Checks

| Working directory | Command | Purpose |
| --- | --- | --- |
| `backend/` with the virtual environment active | `python -m unittest discover -s tests` | Database initialization, routes, origin restrictions and service fallback |
| `frontend/` | `npm test` | Coordinates, markers, place search and preview isolation |
| `frontend/` | `npm run lint` | JavaScript and React checks |
| `frontend/` | `npm run build` | Create the production bundle in `dist/` |

## API reference

The [Flask routes](backend/app.py) accept JSON. Use the local server for test submissions.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/` | Check that Flask responds |
| GET | `/requests` | Read the shared incident feed |
| GET | `/responders` | Read simulated responders with dispatched status |
| POST | `/request-help` | Save a report and return its ID, priority and timer |
| POST | `/nearby/hospitals` | Look up hospitals from latitude and longitude |
| POST | `/nearby/fire-stations` | Look up fire stations |
| POST | `/nearby/police-stations` | Look up police stations |
| PUT | `/responders/<id>` | Update a simulated responder’s coordinates and status |

A local lookup requires no report submission.

```sh
curl http://127.0.0.1:5000/nearby/hospitals \
  -H 'Content-Type: application/json' \
  -d '{"lat":18.5204,"lng":73.8567}'
```

If a submission times out, check **Requests** before retrying. Flask saves the incident before contacting the external service directory, so a report may already exist.

## Code guide

- [App.jsx](frontend/src/App.jsx) manages navigation, report state and feed refreshes.
- [MapView.jsx](frontend/src/MapView.jsx) handles Leaflet layers, markers and map controls.
- [Panels.jsx](frontend/src/Panels.jsx) contains location selection, review, receipts, contacts and history.
- [City.jsx](frontend/src/City.jsx) and [App.css](frontend/src/App.css) draw and animate the emergency scene.
- [Frontend services](frontend/src/services/) handle the API, preview simulation and Nominatim place search.

Built by [Sangini Verma](https://github.com/sanginiv11).
