import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, ThumbsUp } from 'lucide-react';
import StatusBadge from './StatusBadge';
import SeverityBadge from './SeverityBadge';
import { formatDate } from '../utils/dateUtils';

const ReportCard = ({ report, onUpvote, currentUserId }) => {
  const hasUpvoted = report.verifiedBy?.includes(currentUserId);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
      <div className="h-48 w-full bg-gray-200 relative">
        {report.imageUrl ? (
          <img src={report.imageUrl} alt={report.category} className="w-full h-full object-cover" />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">No Image</div>
        )}
        <div className="absolute top-2 right-2 flex space-x-2">
          <StatusBadge status={report.status} />
        </div>
        <div className="absolute top-2 left-2 flex space-x-2">
          <SeverityBadge severity={report.severity} />
        </div>
      </div>
      
      <div className="p-5">
        <h3 className="font-bold text-lg text-gray-800 mb-2 truncate">{report.category}</h3>
        
        <div className="space-y-2 mb-4">
          <div className="flex items-start text-sm text-gray-600">
            <MapPin className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
            <span className="line-clamp-2">{report.address}</span>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <Calendar className="w-4 h-4 mr-2 flex-shrink-0" />
            <span>{formatDate(report.createdAt)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
          <button 
            onClick={() => onUpvote && onUpvote(report.id)}
            disabled={hasUpvoted || report.userId === currentUserId}
            className={`flex items-center text-sm font-medium ${
              hasUpvoted ? 'text-blue-600' : 'text-gray-500 hover:text-blue-600'
            } transition-colors disabled:opacity-50 disabled:cursor-not-allowed`}
            title={hasUpvoted ? 'You verified this' : report.userId === currentUserId ? 'Cannot verify your own report' : 'Verify this report'}
          >
            <ThumbsUp className={`w-4 h-4 mr-1 ${hasUpvoted ? 'fill-current' : ''}`} />
            {report.upvotes || 0} Verify
          </button>
          
          <Link 
            to={`/report/${report.id}`}
            className="text-sm font-medium text-blue-600 hover:text-blue-800"
          >
            View Details &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ReportCard;
