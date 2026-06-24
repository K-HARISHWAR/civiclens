import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Camera, LogOut, Map as MapIcon, LayoutDashboard, List, User } from 'lucide-react';
import { authService } from '../services/authService';

const Navbar = ({ user, isAdmin }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await authService.logoutUser();
    navigate('/login');
  };

  const NavLink = ({ to, icon: Icon, children }) => {
    const isActive = location.pathname === to;
    return (
      <Link 
        to={to} 
        className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
          isActive ? 'bg-blue-700 text-white' : 'text-blue-100 hover:bg-blue-600 hover:text-white'
        }`}
      >
        {Icon && <Icon className="w-4 h-4 mr-1.5" />}
        {children}
      </Link>
    );
  };

  return (
    <nav className="bg-blue-600 text-white shadow-md z-10 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center flex-shrink-0">
              <Camera className="w-8 h-8 mr-2 text-white" />
              <span className="font-bold text-xl tracking-tight">CivicLens</span>
            </Link>
            
            {user && !isAdmin && (
              <div className="hidden md:ml-8 md:flex md:space-x-2">
                <NavLink to="/dashboard" icon={LayoutDashboard}>Dashboard</NavLink>
                <NavLink to="/report-issue" icon={Camera}>Report Issue</NavLink>
                <NavLink to="/track-reports" icon={List}>Track Reports</NavLink>
                <NavLink to="/map" icon={MapIcon}>Map View</NavLink>
              </div>
            )}
          </div>

          <div className="flex items-center">
            {user ? (
              <div className="flex items-center space-x-4">
                <div className="hidden md:flex items-center text-sm bg-blue-700 px-3 py-1.5 rounded-full">
                  <User className="w-4 h-4 mr-2" />
                  <span className="font-medium mr-1">{user.displayName || user.email}</span>
                  <span className="text-blue-300 text-xs uppercase px-1.5 bg-blue-800 rounded ml-2">{isAdmin ? 'Admin' : 'Citizen'}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-full hover:bg-blue-700 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex space-x-2">
                <Link to="/login" className="px-4 py-2 rounded-md text-sm font-medium text-white hover:bg-blue-700 transition-colors">
                  Login
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Mobile nav for citizens */}
      {user && !isAdmin && (
        <div className="md:hidden border-t border-blue-500 overflow-x-auto">
          <div className="flex space-x-1 p-2">
            <NavLink to="/dashboard" icon={LayoutDashboard}>Dashboard</NavLink>
            <NavLink to="/report-issue" icon={Camera}>Report</NavLink>
            <NavLink to="/track-reports" icon={List}>Track</NavLink>
            <NavLink to="/map" icon={MapIcon}>Map</NavLink>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
