import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, Plus, MapPin } from 'lucide-react';

export default function AdminDashboard() {
  const { token } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [formData, setFormData] = useState({
    title: '', type: 'Earthquake', severity: 'High', description: '', lat: '', lng: ''
  });

  useEffect(() => {
    fetchAlerts();
  }, []);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        location: { lat: parseFloat(formData.lat), lng: parseFloat(formData.lng) }
      };
      await axios.post('http://localhost:5000/api/alerts', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // The socket event will be handled by the map, but we should also re-fetch here
      fetchAlerts();
      setFormData({ title: '', type: 'Earthquake', severity: 'High', description: '', lat: '', lng: '' });
    } catch (err) {
      console.error(err);
    }
  };

  const markResolved = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/alerts/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchAlerts();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="md:flex md:items-center md:justify-between mb-8">
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
            Admin Dashboard
          </h2>
          <p className="mt-1 text-sm text-gray-500">Dispatch alerts and manage emergency reports.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <Plus className="mr-2 h-5 w-5 text-red-600" /> Dispatch New Alert
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Title</label>
                <input type="text" required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 sm:text-sm p-2 border" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Type</label>
                  <select className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 sm:text-sm p-2 border" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                    <option>Earthquake</option>
                    <option>Flood</option>
                    <option>Fire</option>
                    <option>Tsunami</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Severity</label>
                  <select className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 sm:text-sm p-2 border" value={formData.severity} onChange={e => setFormData({...formData, severity: e.target.value})}>
                    <option>Low</option>
                    <option>Moderate</option>
                    <option>High</option>
                    <option>Critical</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Latitude</label>
                  <input type="number" step="any" required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 sm:text-sm p-2 border" value={formData.lat} onChange={e => setFormData({...formData, lat: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Longitude</label>
                  <input type="number" step="any" required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 sm:text-sm p-2 border" value={formData.lng} onChange={e => setFormData({...formData, lng: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <textarea rows={3} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 sm:text-sm p-2 border" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              </div>
              <button type="submit" className="w-full inline-flex justify-center rounded-md border border-transparent bg-red-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2">
                Broadcast Alert
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-4 py-5 sm:px-6 flex justify-between items-center bg-gray-50 border-b border-gray-200">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Recent Alerts</h3>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                {alerts.filter(a => a.status === 'Active').length} Active
              </span>
            </div>
            <ul className="divide-y divide-gray-200">
              {alerts.length === 0 ? (
                <li className="p-6 text-center text-gray-500">No alerts found.</li>
              ) : alerts.map(alert => (
                <li key={alert._id} className="p-4 sm:px-6 hover:bg-gray-50 transition">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <AlertCircle className={`h-6 w-6 ${alert.status === 'Active' ? 'text-red-500' : 'text-green-500'} mr-3`} />
                      <div>
                        <p className="text-sm font-medium text-indigo-600 truncate">{alert.title}</p>
                        <p className="flex items-center text-sm text-gray-500 mt-1">
                          <MapPin className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                          {alert.location.lat.toFixed(4)}, {alert.location.lng.toFixed(4)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="flex flex-col items-end">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${alert.severity === 'Critical' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                          {alert.severity}
                        </span>
                        <span className="text-xs text-gray-500 mt-1">{new Date(alert.createdAt).toLocaleString()}</span>
                      </div>
                      {alert.status === 'Active' && (
                        <button onClick={() => markResolved(alert._id)} className="text-sm text-green-600 hover:text-green-900 bg-green-50 px-3 py-1 rounded-md border border-green-200">
                          Resolve
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
