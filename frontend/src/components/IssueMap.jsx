import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import SeverityBadge from './SeverityBadge';

// Fix Leaflet's default icon path issues with Vite
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

const IssueMap = ({ reports, height = "400px" }) => {
  // Default center to a rough geographical center of the data or a default (e.g. NYC)
  const defaultCenter = [40.7128, -74.0060];
  
  const validReports = reports.filter(r => r.latitude && r.longitude);
  
  const center = validReports.length > 0 
    ? [validReports[0].latitude, validReports[0].longitude] 
    : defaultCenter;

  return (
    <div className="rounded-xl overflow-hidden border border-gray-200 shadow-sm" style={{ height }}>
      <MapContainer center={center} zoom={12} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {validReports.map(report => (
          <Marker key={report.id} position={[report.latitude, report.longitude]}>
            <Popup>
              <div className="p-1 min-w-[200px]">
                <h4 className="font-bold mb-1 text-sm">{report.category}</h4>
                <div className="flex space-x-1 mb-2">
                  <StatusBadge status={report.status} />
                  <SeverityBadge severity={report.severity} />
                </div>
                <p className="text-xs text-gray-600 mb-2 truncate">{report.address}</p>
                <Link to={`/report/${report.id}`} className="text-blue-600 text-xs font-medium hover:underline">
                  View Details &rarr;
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default IssueMap;
