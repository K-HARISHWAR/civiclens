import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { authService } from './services/authService';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import CitizenDashboard from './pages/CitizenDashboard';
import ReportIssue from './pages/ReportIssue';
import TrackReports from './pages/TrackReports';
import AdminDashboard from './pages/AdminDashboard';
import ReportDetails from './pages/ReportDetails';
import MapView from './pages/MapView';

// Components
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

function App() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = authService.onAuthStateChanged((user, userProfile) => {
      setUser(user);
      setProfile(userProfile);
      setLoading(false);
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  if (loading) {
    return <div className="h-screen flex items-center justify-center">Loading...</div>;
  }

  const role = profile?.role || 'citizen';
  const isAdmin = role === 'admin';

  return (
    <Router>
      <div className="flex flex-col min-h-screen bg-gray-100">
        <Navbar user={user} isAdmin={isAdmin} />
        
        <div className="flex flex-1 overflow-hidden">
          {user && isAdmin && <Sidebar />}
          
          <main className={`flex-1 overflow-y-auto p-4 md:p-6 ${user && isAdmin ? 'md:ml-64' : ''}`}>
            <Routes>
              {!user ? (
                <>
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="*" element={<Navigate to="/login" />} />
                </>
              ) : isAdmin ? (
                <>
                  <Route path="/" element={<Navigate to="/admin" />} />
                  <Route path="/admin" element={<AdminDashboard />} />
                  <Route path="/report/:id" element={<ReportDetails />} />
                  <Route path="/map" element={<MapView />} />
                  <Route path="*" element={<Navigate to="/admin" />} />
                </>
              ) : (
                <>
                  <Route path="/" element={<Navigate to="/dashboard" />} />
                  <Route path="/dashboard" element={<CitizenDashboard />} />
                  <Route path="/report-issue" element={<ReportIssue />} />
                  <Route path="/track-reports" element={<TrackReports />} />
                  <Route path="/report/:id" element={<ReportDetails />} />
                  <Route path="/map" element={<MapView />} />
                  <Route path="*" element={<Navigate to="/dashboard" />} />
                </>
              )}
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;
