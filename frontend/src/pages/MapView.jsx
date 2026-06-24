import React, { useState, useEffect } from 'react';
import { reportService } from '../services/reportService';
import IssueMap from '../components/IssueMap';
import LoadingSpinner from '../components/LoadingSpinner';

const MapView = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
    fetchReports();
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-900">City-wide Issue Map</h1>
        <p className="text-gray-500">Geographical view of all reported civic issues.</p>
      </div>
      
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden relative">
        <IssueMap reports={reports} height="100%" />
        
        {/* Map Legend Overlay */}
        <div className="absolute bottom-6 left-6 bg-white/90 backdrop-blur-sm p-4 rounded-lg shadow-md border border-gray-100 z-[1000] max-w-xs">
          <h3 className="text-sm font-bold text-gray-800 mb-2">Legend</h3>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
            <div className="flex items-center">
              <span className="w-3 h-3 rounded-full bg-blue-500 mr-2"></span> Reported
            </div>
            <div className="flex items-center">
              <span className="w-3 h-3 rounded-full bg-green-500 mr-2"></span> Resolved
            </div>
            <div className="flex items-center">
              <span className="w-3 h-3 rounded-full bg-orange-500 mr-2"></span> In Progress
            </div>
            <div className="flex items-center">
              <span className="w-3 h-3 rounded-full bg-red-500 mr-2"></span> Critical
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapView;
