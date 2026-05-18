import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertTriangle, LogOut, Map } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-red-700 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center space-x-2 font-bold text-xl">
            <AlertTriangle className="h-6 w-6" />
            <span>DisasterAlert</span>
          </Link>
          
          <div className="flex items-center space-x-4">
            <Link to="/" className="hover:text-red-200 flex items-center space-x-1">
              <Map className="h-4 w-4" />
              <span>Map</span>
            </Link>
            
            {user.role === 'admin' && (
              <Link to="/admin" className="hover:text-red-200 font-medium">
                Admin Panel
              </Link>
            )}
            
            <div className="pl-4 border-l border-red-500 flex items-center space-x-3">
              <span className="text-sm">Hi, {user.name}</span>
              <button onClick={handleLogout} className="text-red-200 hover:text-white transition">
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
