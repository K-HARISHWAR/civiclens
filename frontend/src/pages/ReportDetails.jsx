import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { MapPin, ArrowLeft, Calendar, User, Info, AlertTriangle, Building, ShieldCheck, ThumbsUp } from 'lucide-react';
import { reportService } from '../services/reportService';
import { authService } from '../services/authService';
import StatusBadge from '../components/StatusBadge';
import SeverityBadge from '../components/SeverityBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import IssueMap from '../components/IssueMap';
import { formatDate } from '../utils/dateUtils';

const ReportDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [user, setUser] = useState(null);
  const [role, setRole] = useState('citizen');
  const isAdmin = role === 'admin';

  useEffect(() => {
    const init = async () => {
      const currentUser = await authService.getCurrentUser();
      if (currentUser) {
        setUser(currentUser);
        const profile = await authService.getCurrentProfile();
        setRole(profile?.role || 'citizen');
      }
      fetchReport();
    };
    init();
  }, [id]);

  const fetchReport = async () => {
    try {
      const data = await reportService.getReportById(id);
      if (data) {
        setReport(data);
      } else {
        setError('Report not found');
      }
    } catch (err) {
      console.error("Error fetching report:", err);
      setError('Failed to load report details');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    try {
      await reportService.updateReportStatus(id, newStatus, user?.id);
      fetchReport();
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Failed to update status.");
    }
  };

  const handleUpvote = async () => {
    if (!user) return;
    try {
      await reportService.verifyReport(id, user.id);
      fetchReport();
    } catch (error) {
      console.error("Error upvoting:", error);
    }
  };

  if (loading) return <LoadingSpinner />;
  
  if (error || !report) return (
    <div className="text-center py-20">
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Oops!</h2>
      <p className="text-gray-500 mb-6">{error || 'Something went wrong.'}</p>
      <button onClick={() => navigate(-1)} className="text-blue-600 font-medium hover:underline">
        &larr; Go Back
      </button>
    </div>
  );

  const hasUpvoted = report.verifiedBy?.includes(user?.id);
  const isOwner = report.userId === user?.id;

  return (
    <div className="max-w-5xl mx-auto pb-10">
      <button 
        onClick={() => navigate(-1)} 
        className="flex items-center text-gray-500 hover:text-blue-600 font-medium mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-1" /> Back
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Header section */}
        <div className="md:flex h-64 md:h-96">
          <div className="md:w-1/2 h-full bg-gray-200">
            {report.imageUrl ? (
              <img src={report.imageUrl} alt={report.category} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">No Image Available</div>
            )}
          </div>
          <div className="md:w-1/2 p-6 md:p-8 flex flex-col justify-center bg-gray-50">
            <div className="flex space-x-2 mb-4">
              <StatusBadge status={report.status} />
              <SeverityBadge severity={report.severity} />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{report.category}</h1>
            
            <div className="space-y-3">
              <div className="flex items-start text-gray-600">
                <MapPin className="w-5 h-5 mr-3 text-blue-600 flex-shrink-0 mt-0.5" />
                <span>{report.address}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <Calendar className="w-5 h-5 mr-3 text-blue-600 flex-shrink-0" />
                <span>Reported on {formatDate(report.createdAt)}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <User className="w-5 h-5 mr-3 text-blue-600 flex-shrink-0" />
                <span>By {report.userName || 'Anonymous'}</span>
              </div>
            </div>

            <div className="mt-8 flex items-center">
              <div className="bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-100 flex items-center mr-4">
                <ThumbsUp className="w-5 h-5 text-blue-600 mr-2" />
                <span className="font-bold text-gray-800 mr-1">{report.upvotes || 0}</span>
                <span className="text-sm text-gray-500">Verifications</span>
              </div>
              
              {!isAdmin && (
                <button
                  onClick={handleUpvote}
                  disabled={hasUpvoted || isOwner}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    hasUpvoted 
                      ? 'bg-blue-100 text-blue-700 cursor-default' 
                      : isOwner 
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {hasUpvoted ? 'Verified' : 'Verify this Issue'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* AI Details and Map section */}
        <div className="grid md:grid-cols-2 gap-0 border-t border-gray-200">
          <div className="p-6 md:p-8 border-b md:border-b-0 md:border-r border-gray-200 space-y-6">
            <h2 className="text-xl font-bold text-gray-800 flex items-center">
              <Info className="w-5 h-5 mr-2 text-blue-600" /> AI Analysis Details
            </h2>
            
            <div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1 flex items-center">
                <AlertTriangle className="w-4 h-4 mr-1 text-gray-400" /> Description
              </h3>
              <p className="text-gray-800 leading-relaxed bg-gray-50 p-4 rounded-lg border border-gray-100">
                {report.description || 'No description provided.'}
              </p>
            </div>
            
            <div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1 flex items-center">
                <Building className="w-4 h-4 mr-1 text-gray-400" /> Recommended Department
              </h3>
              <p className="text-gray-800 font-medium">
                {report.recommendedDepartment || 'General Civic Department'}
              </p>
            </div>
            
            <div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1 flex items-center">
                <ShieldCheck className="w-4 h-4 mr-1 text-gray-400" /> Citizen Safety Tip
              </h3>
              <div className="bg-blue-50 text-blue-800 p-4 rounded-lg border border-blue-100">
                {report.citizenSafetyTip || 'Please stay safe and avoid the area if dangerous.'}
              </div>
            </div>
          </div>

          <div className="p-6 md:p-8">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <MapPin className="w-5 h-5 mr-2 text-blue-600" /> Location Map
            </h2>
            <IssueMap reports={[report]} height="300px" />
            
            {isAdmin && (
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Admin Actions</h3>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => handleStatusUpdate('Verified')} className="px-4 py-2 bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-lg font-medium text-sm transition-colors">Mark Verified</button>
                  <button onClick={() => handleStatusUpdate('In Progress')} className="px-4 py-2 bg-orange-100 text-orange-700 hover:bg-orange-200 rounded-lg font-medium text-sm transition-colors">Mark In Progress</button>
                  <button onClick={() => handleStatusUpdate('Resolved')} className="px-4 py-2 bg-green-100 text-green-700 hover:bg-green-200 rounded-lg font-medium text-sm transition-colors">Mark Resolved</button>
                  <button onClick={() => handleStatusUpdate('Rejected')} className="px-4 py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg font-medium text-sm transition-colors">Reject</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportDetails;
