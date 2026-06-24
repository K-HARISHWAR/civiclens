import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Camera, FileText, CheckCircle, Map as MapIcon, Award } from 'lucide-react';
import { reportService } from '../services/reportService';
import { authService } from '../services/authService';
import DashboardCard from '../components/DashboardCard';
import LoadingSpinner from '../components/LoadingSpinner';

const CitizenDashboard = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUserAndReports = async () => {
      try {
        const currentUser = await authService.getCurrentUser();
        setUser(currentUser);
        if (currentUser?.id) {
          const userReports = await reportService.getReportsByUser(currentUser.id);
          setReports(userReports);
        }
      } catch (error) {
        console.error("Error fetching reports:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUserAndReports();
  }, []);

  if (loading) return <LoadingSpinner />;

  const verifiedCount = reports.filter(r => r.status === 'Verified').length;
  const resolvedCount = reports.filter(r => r.status === 'Resolved').length;
  // Calculate points: 10 per report, 20 extra if verified, 50 if resolved
  const points = reports.length * 10 + verifiedCount * 20 + resolvedCount * 50;

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Hello, {user?.user_metadata?.name || user?.email || 'Citizen'}!</h1>
          <p className="text-gray-500">Welcome to your CivicLens dashboard.</p>
        </div>
        
        <Link 
          to="/report-issue" 
          className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium shadow-sm transition-colors"
        >
          <Camera className="w-5 h-5 mr-2" />
          Report New Issue
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <DashboardCard 
          title="Total Reports" 
          value={reports.length} 
          icon={FileText} 
          colorClass="bg-blue-600 text-blue-600" 
        />
        <DashboardCard 
          title="Verified Reports" 
          value={verifiedCount} 
          icon={CheckCircle} 
          colorClass="bg-green-600 text-green-600" 
        />
        <DashboardCard 
          title="Resolved Issues" 
          value={resolvedCount} 
          icon={MapIcon} 
          colorClass="bg-purple-600 text-purple-600" 
        />
        <DashboardCard 
          title="Civic Points" 
          value={points} 
          icon={Award} 
          colorClass="bg-yellow-500 text-yellow-600" 
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-bold text-gray-800">Your Recent Activity</h2>
          <Link to="/track-reports" className="text-blue-600 hover:text-blue-800 text-sm font-medium">
            View All &rarr;
          </Link>
        </div>
        
        {reports.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-300">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-200 mb-4">
              <Camera className="w-6 h-6 text-gray-500" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">No reports yet</h3>
            <p className="text-gray-500 mb-4">You haven't reported any civic issues yet.</p>
            <Link to="/report-issue" className="text-blue-600 font-medium hover:underline">
              Submit your first report
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {reports.slice(0, 3).map(report => (
              <div key={report.id} className="flex items-center p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="w-16 h-16 rounded bg-gray-200 flex-shrink-0 overflow-hidden mr-4">
                  {report.imageUrl ? (
                    <img src={report.imageUrl} alt={report.category} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gray-200 flex items-center justify-center text-xs text-gray-400">No Img</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-gray-900 truncate">{report.category}</h4>
                  <p className="text-sm text-gray-500 truncate">{report.address}</p>
                  <p className="text-xs text-gray-400 mt-1">{new Date(report.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="ml-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    report.status === 'Resolved' ? 'bg-green-100 text-green-800' : 
                    report.status === 'Verified' ? 'bg-blue-100 text-blue-800' : 
                    report.status === 'In Progress' ? 'bg-orange-100 text-orange-800' : 
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {report.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CitizenDashboard;
