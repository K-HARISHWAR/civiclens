import React from 'react';

const DashboardCard = ({ title, value, icon: Icon, colorClass = 'bg-white text-blue-600' }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center">
      <div className={`p-4 rounded-lg mr-4 ${colorClass} bg-opacity-10`}>
        {Icon && <Icon className="w-8 h-8" />}
      </div>
      <div>
        <h3 className="text-gray-500 text-sm font-medium">{title}</h3>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
      </div>
    </div>
  );
};

export default DashboardCard;
