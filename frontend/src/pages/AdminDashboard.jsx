import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, CheckCircle, AlertTriangle, PlayCircle, CheckSquare } from 'lucide-react';
import { reportService } from '../services/reportService';
import DashboardCard from '../components/DashboardCard';
import StatusBadge from '../components/StatusBadge';
import SeverityBadge from '../components/SeverityBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatDate } from '../utils/dateUtils';
import { getCurrentUser } from "../services/authService";

const AdminDashboard = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const init = async () => {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
      fetchReports();
    };
    init();
  }, []);

  const fetchReports = async () => {
    try {
      const allReports = await reportService.getAllReports();
      setReports(allReports);
    } catch (error) {
      console.error("Error fetching reports:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await reportService.updateReportStatus(id, newStatus, user?.id);
      fetchReports(); // Refresh data
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Failed to update status.");
    }
  };

  if (loading) return <LoadingSpinner />;

  const stats = {
    total: reports.length,
    reported: reports.filter(r => r.status === 'Reported').length,
    verified: reports.filter(r => r.status === 'Verified').length,
    inProgress: reports.filter(r => r.status === 'In Progress').length,
    resolved: reports.filter(r => r.status === 'Resolved').length,
    critical: reports.filter(r => r.severity === 'Critical' && r.status !== 'Resolved').length
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500">Manage and track civic issues across the city.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <DashboardCard title="Total" value={stats.total} icon={FileText} colorClass="bg-blue-500 text-blue-600" />
        <DashboardCard title="Reported" value={stats.reported} colorClass="bg-gray-500 text-gray-600" />
        <DashboardCard title="Verified" value={stats.verified} colorClass="bg-indigo-500 text-indigo-600" />
        <DashboardCard title="In Progress" value={stats.inProgress} colorClass="bg-orange-500 text-orange-600" />
        <DashboardCard title="Resolved" value={stats.resolved} colorClass="bg-green-500 text-green-600" />
        <DashboardCard title="Critical" value={stats.critical} icon={AlertTriangle} colorClass="bg-red-500 text-red-600" />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
          <h2 className="text-lg font-bold text-gray-800">Recent Reports</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Report</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status & Severity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {reports.map((report) => (
                <tr key={report.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 flex-shrink-0 rounded bg-gray-200 overflow-hidden">
                        {report.imageUrl ? (
                          <img className="h-10 w-10 object-cover" src={report.imageUrl} alt="" />
                        ) : (
                          <span className="text-xs text-gray-400 flex items-center justify-center h-full">No Img</span>
                        )}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{report.category}</div>
                        <div className="text-sm text-gray-500">{report.recommendedDepartment}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 truncate w-48" title={report.address}>{report.address}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col space-y-1 items-start">
                      <StatusBadge status={report.status} />
                      <SeverityBadge severity={report.severity} />
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(report.createdAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                    <div className="flex flex-col space-y-2 items-center">
                      <select
                        value={report.status}
                        onChange={(e) => handleStatusUpdate(report.id, e.target.value)}
                        className="text-xs border-gray-300 rounded focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="Reported">Reported</option>
                        <option value="Verified">Verified</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                      <Link to={`/report/${report.id}`} className="text-blue-600 hover:text-blue-900 text-xs">
                        View Details
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
              
              {reports.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center text-gray-500">
                    No reports found in the system.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
