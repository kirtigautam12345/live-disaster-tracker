import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import axios from 'axios';
import { io } from 'socket.io-client';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import { Bell, Activity, Navigation, Info, ShieldAlert } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

// Haversine formula for distance calculation
function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI/180);
  const dLon = (lon2 - lon1) * (Math.PI/180); 
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * (Math.PI/180)) * Math.cos(lat2 * (Math.PI/180)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  return R * c; 
}

const getSafetyAdvice = (type) => {
  const lowerType = type.toLowerCase();
  if (lowerType.includes('earthquake')) return 'Drop, cover, and hold on. Stay away from windows and heavy furniture.';
  if (lowerType.includes('tsunami')) return 'Move to higher ground immediately. Do not wait for official warnings if you feel a strong quake.';
  if (lowerType.includes('fire')) return 'Evacuate immediately if instructed. Stay low to avoid smoke inhalation.';
  if (lowerType.includes('flood')) return 'Move to higher ground. Do not walk or drive through flood waters (Turn Around, Don\'t Drown).';
  return 'Stay alert and monitor local emergency broadcast channels.';
};

// Map controller to handle flying to selected points
function MapController({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, zoom, { duration: 1.5 });
    }
  }, [center, zoom, map]);
  return null;
}

export default function MapDashboard() {
  const { token } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [mapCenter, setMapCenter] = useState([20.5937, 78.9629]);
  const [mapZoom, setMapZoom] = useState(5);
  const [liveNotification, setLiveNotification] = useState(null);
  const socketRef = useRef();

  useEffect(() => {
    // 1. Fetch initial alerts
    fetchAlerts();
    
    // 2. Get user location
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation([latitude, longitude]);
        setMapCenter([latitude, longitude]);
        setMapZoom(6);
      }, (error) => {
        console.warn("Geolocation denied or failed:", error.message);
      });
    }

    // 3. Setup real-time sockets
    socketRef.current = io('http://localhost:5000');
    
    socketRef.current.on('new_alert', (newAlert) => {
      setAlerts(prev => [newAlert, ...prev]);
      setLiveNotification(newAlert);
      setTimeout(() => setLiveNotification(null), 10000); // 10 seconds display
    });

    socketRef.current.on('update_alert', (updatedAlert) => {
      setAlerts(prev => prev.map(a => a._id === updatedAlert._id ? updatedAlert : a));
    });

    return () => socketRef.current.disconnect();
  }, [token]);

  const fetchAlerts = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/alerts', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAlerts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const focusAlert = (alert) => {
    setMapCenter([alert.location.lat, alert.location.lng]);
    setMapZoom(9);
  };

  const getCustomIcon = (severity, status) => {
    let color = '#dc2626'; // Critical
    let isPulsing = false;
    
    if (severity === 'High') { color = '#f97316'; isPulsing = true; }
    else if (severity === 'Critical') { isPulsing = true; }
    else if (severity === 'Moderate') color = '#eab308';
    else if (severity === 'Low') color = '#22c55e';
    
    const opacity = status === 'Resolved' ? '0.4' : '1';
    
    // Create a CSS radar pulse effect for severe active alerts
    const pulseHtml = (isPulsing && status === 'Active') 
      ? `<div style="position:absolute; width:40px; height:40px; border-radius:50%; background-color:${color}; opacity:0.4; left:-20px; top:-20px; animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>`
      : '';

    const markerHtmlStyles = `
      background-color: ${color};
      width: 16px;
      height: 16px;
      display: block;
      left: -8px;
      top: -8px;
      position: relative;
      border-radius: 50%;
      border: 2px solid #FFFFFF;
      opacity: ${opacity};
      box-shadow: 0 0 8px rgba(0,0,0,0.6);
      z-index: 10;
    `;

    return L.divIcon({
      className: "custom-pin",
      iconAnchor: [0, 0],
      popupAnchor: [0, -10],
      html: `<div style="position:relative;">${pulseHtml}<span style="${markerHtmlStyles}" /></div>`
    });
  };

  const userIcon = L.divIcon({
    className: "user-pin",
    iconAnchor: [0, 0],
    html: `<div style="background-color:#3b82f6; width:14px; height:14px; border-radius:50%; border:2px solid white; box-shadow:0 0 10px rgba(0,0,0,0.5); left:-7px; top:-7px; position:relative;"></div>`
  });

  return (
    <div className="flex h-[calc(100vh-64px)] w-full overflow-hidden bg-gray-900 text-white">
      
      {/* Injecting simple ping animation for radar */}
      <style>{`
        @keyframes ping {
          75%, 100% { transform: scale(2.5); opacity: 0; }
        }
      `}</style>

      {/* Sidebar - Live Feed */}
      <div className="w-96 flex-shrink-0 bg-gray-900 border-r border-gray-800 flex flex-col h-full shadow-2xl z-20">
        <div className="p-4 border-b border-gray-800 bg-gray-800/50 flex items-center justify-between">
          <h2 className="text-lg font-bold flex items-center text-red-500">
            <Activity className="w-5 h-5 mr-2 animate-pulse" /> Live Incident Feed
          </h2>
          <span className="text-xs bg-red-500/20 text-red-400 px-2 py-1 rounded-full border border-red-500/30">
            {alerts.filter(a => a.status === 'Active').length} Active
          </span>
        </div>
        
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {alerts.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-sm">No incidents reported.</div>
          ) : (
            <ul className="divide-y divide-gray-800">
              {alerts.map(alert => {
                let distance = null;
                if (userLocation) {
                  distance = getDistanceFromLatLonInKm(
                    userLocation[0], userLocation[1], 
                    alert.location.lat, alert.location.lng
                  ).toFixed(1);
                }

                return (
                  <li 
                    key={alert._id} 
                    onClick={() => focusAlert(alert)}
                    className={`p-4 hover:bg-gray-800 cursor-pointer transition-colors border-l-4 ${
                      alert.status === 'Resolved' ? 'border-gray-600 opacity-60' :
                      alert.severity === 'Critical' ? 'border-red-600 bg-red-900/10' :
                      alert.severity === 'High' ? 'border-orange-500 bg-orange-900/10' :
                      alert.severity === 'Moderate' ? 'border-yellow-500' : 'border-green-500'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-bold text-sm text-gray-200 line-clamp-1 pr-2">{alert.title}</span>
                      <span className="text-[10px] text-gray-400 whitespace-nowrap">
                        {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    
                    <div className="flex items-center text-xs text-gray-400 mb-2">
                      <ShieldAlert className="w-3 h-3 mr-1" />
                      {alert.type} • {alert.severity}
                    </div>

                    {distance && alert.status === 'Active' && (
                      <div className="mt-2 text-xs font-mono bg-gray-950 rounded px-2 py-1 flex items-center text-gray-300 w-fit border border-gray-800">
                        <Navigation className="w-3 h-3 mr-1 text-blue-400" />
                        {distance} km away from you
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Main Map Area */}
      <div className="flex-1 relative">
        
        {/* Live Notification Popup (Over Map) */}
        {liveNotification && (
          <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-[2000] bg-red-600 text-white px-6 py-4 rounded-xl shadow-[0_0_30px_rgba(220,38,38,0.4)] flex items-center space-x-4 animate-bounce border border-red-400 pointer-events-none">
            <Bell className="h-8 w-8 animate-pulse text-white" />
            <div>
              <p className="text-xs font-bold tracking-wider text-red-200 uppercase mb-0.5">Emergency Broadcast System</p>
              <h4 className="font-bold text-lg leading-tight">{liveNotification.title}</h4>
              <p className="text-sm mt-1">{liveNotification.type} Warning issued.</p>
            </div>
          </div>
        )}

        <MapContainer center={mapCenter} zoom={mapZoom} style={{ height: '100%', width: '100%', zIndex: 1, backgroundColor: '#0f172a' }}>
          <MapController center={mapCenter} zoom={mapZoom} />
          
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" // Dark mode map tiles
          />
          
          {/* Render User Location if available */}
          {userLocation && (
            <Marker position={userLocation} icon={userIcon}>
              <Popup className="custom-popup">
                <div className="text-center font-bold text-gray-800 p-1">Your Location</div>
              </Popup>
            </Marker>
          )}

          {/* Render Alerts */}
          {alerts.map(alert => (
            <Marker
              key={alert._id}
              position={[alert.location.lat, alert.location.lng]}
              icon={getCustomIcon(alert.severity, alert.status)}
            >
              <Popup>
                <div className="p-2 min-w-[240px] text-gray-800">
                  <div className="flex items-center space-x-2 mb-2 border-b pb-2">
                    <div className={`w-3 h-3 rounded-full ${
                      alert.severity === 'Critical' ? 'bg-red-600' :
                      alert.severity === 'High' ? 'bg-orange-500' :
                      alert.severity === 'Moderate' ? 'bg-yellow-500' : 'bg-green-500'
                    }`}></div>
                    <h3 className="font-bold text-sm uppercase tracking-wide">{alert.type} ALERT</h3>
                  </div>
                  
                  <h4 className="font-bold text-lg mb-1 leading-tight">{alert.title}</h4>
                  <p className="text-xs text-gray-500 mb-3">{new Date(alert.createdAt).toLocaleString()}</p>
                  
                  {alert.status === 'Active' && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-2 mb-3 rounded-r text-xs">
                      <span className="font-bold flex items-center text-red-700 mb-1">
                        <Info className="w-3 h-3 mr-1" /> Action Required:
                      </span>
                      <span className="text-red-900">{getSafetyAdvice(alert.type)}</span>
                    </div>
                  )}

                  <p className="text-sm italic text-gray-600 bg-gray-100 p-2 rounded">{alert.description}</p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
