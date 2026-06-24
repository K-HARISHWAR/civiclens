import React from 'react';
import { SEVERITY_COLORS } from '../utils/constants';

const SeverityBadge = ({ severity }) => {
  const colorClass = SEVERITY_COLORS[severity] || 'bg-gray-100 text-gray-800';
  
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${colorClass}`}>
      {severity}
    </span>
  );
};

export default SeverityBadge;
