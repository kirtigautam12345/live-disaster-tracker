# Real-Time Disaster Alert System

A production-ready, real-time Disaster Alert System built using the MERN stack. This application provides an intuitive, high-fidelity emergency management Map Dashboard with automated USGS disaster data integration, user geolocation for distance assessment, and a professional-grade UI with live feeds and actionable safety guidance for citizens.

## Features

- **Interactive Map Dashboard:** Real-time visualization of disasters globally using Leaflet maps.
- **USGS Integration:** Automated ingestion of real-time disaster data from the United States Geological Survey (USGS).
- **User Geolocation:** Calculates distance from disasters to the user for accurate threat assessment.
- **Real-Time Live Feeds:** Instant updates and alerts broadcasted to connected users via Socket.io.
- **Safety Guidance:** Actionable instructions for citizens based on the type and severity of the disaster.
- **Automated Data Fetching:** Background cron jobs seamlessly sync new disaster events periodically.

## Technology Stack

### Frontend
- **React (Vite):** Fast, modern frontend framework.
- **Tailwind CSS:** Utility-first CSS framework for a premium UI.
- **React Leaflet:** Interactive map components.
- **Socket.io-client:** Real-time bidirectional event-based communication.
- **Axios:** Promise-based HTTP client.
- **Lucide React:** Beautifully crafted icons.

### Backend
- **Node.js & Express:** Robust backend server and API routing.
- **MongoDB & Mongoose:** NoSQL database and object modeling.
- **Socket.io:** Real-time web socket communication for live alerts.
- **Node-Cron:** Task scheduler for automating USGS data fetching.
- **Axios:** For making API requests to external disaster data sources.
- **JSON Web Tokens (JWT) & Bcrypt:** Secure user authentication.

## Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd disaster-alert-system
   ```

2. **Backend Setup:**
   ```bash
   cd backend
   npm install
   ```
   - Create a `.env` file in the `backend` directory and add your environment variables (e.g., `MONGO_URI`, `PORT`, `JWT_SECRET`).
   - Start the backend server:
     ```bash
     npm start
     ```
     *or for development:*
     ```bash
     npm run dev
     ```

3. **Frontend Setup:**
   ```bash
   cd ../frontend
   npm install
   ```
   - Start the frontend development server:
     ```bash
     npm run dev
     ```

4. **Access the Application:**
   Open your browser and navigate to `http://localhost:5173` (or the port specified by Vite).

## Project Structure

```
disaster-alert-system/
├── backend/
│   ├── index.js / server.js
│   ├── package.json
│   └── ...
└── frontend/
    ├── src/
    ├── package.json
    ├── vite.config.js
    └── ...
```

## Future Enhancements
- Implementation of push notifications for offline alerts.
- Integration of more global data sources for comprehensive coverage.
- Advanced filtering and historical data analysis tools.
