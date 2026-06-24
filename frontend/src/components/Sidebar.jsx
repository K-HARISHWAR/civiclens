import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, List, Map as MapIcon, Settings } from 'lucide-react';

const Sidebar = () => {
  const NavItem = ({ to, icon: Icon, children }) => (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center px-4 py-3 mb-2 rounded-lg text-sm font-medium transition-colors ${
          isActive 
            ? 'bg-blue-50 text-blue-700 border-r-4 border-blue-600' 
            : 'text-gray-600 hover:bg-gray-50 hover:text-blue-600'
        }`
      }
    >
      <Icon className="w-5 h-5 mr-3" />
      {children}
    </NavLink>
  );

  return (
    <aside className="hidden md:block w-64 bg-white border-r border-gray-200 fixed left-0 top-16 bottom-0 overflow-y-auto z-10 shadow-sm">
      <div className="p-4">
        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 pl-4">Admin Controls</h2>
        <nav>
          <NavItem to="/admin" icon={LayoutDashboard}>Dashboard</NavItem>
          {/* Real app would have a dedicated reports list view, but MVP combines them */}
          {/* <NavItem to="/admin/reports" icon={List}>All Reports</NavItem> */}
          <NavItem to="/map" icon={MapIcon}>Live Map</NavItem>
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
