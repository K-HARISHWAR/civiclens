import React, { useState, useEffect } from 'react';
import { Filter, Search } from 'lucide-react';
import { reportService } from '../services/reportService';
import { authService } from '../services/authService';
import ReportCard from '../components/ReportCard';
import LoadingSpinner from '../components/LoadingSpinner';

const TrackReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUserAndReports = async () => {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
      fetchReports();
    };
    fetchUserAndReports();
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

  const handleUpvote = async (reportId) => {
    if (!user) return;
    try {
      await reportService.verifyReport(reportId, user.id);
      // Optimistically update UI or re-fetch
      fetchReports();
    } catch (error) {
      console.error("Error upvoting:", error);
    }
  };

  const filteredReports = reports.filter(report => {
    const matchesFilter = filter === 'All' || report.status === filter;
    const matchesSearch = report.category.toLowerCase().includes(search.toLowerCase()) || 
                          report.address.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Track Civic Reports</h1>
          <p className="text-gray-500">View and verify issues reported by the community.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-8 flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full md:w-96">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-colors"
            placeholder="Search by category or address..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center w-full md:w-auto">
          <Filter className="h-5 w-5 text-gray-400 mr-2" />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="block w-full py-2 pl-3 pr-10 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
          >
            <option value="All">All Statuses</option>
            <option value="Reported">Reported</option>
            <option value="Verified">Verified</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>
      </div>

      {filteredReports.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-300">
          <p className="text-gray-500 text-lg">No reports found matching your criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredReports.map(report => (
            <ReportCard 
              key={report.id} 
              report={report} 
              onUpvote={handleUpvote} 
              currentUserId={user?.id}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default TrackReports;
