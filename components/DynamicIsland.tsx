
import React, { useState, useEffect } from 'react';
import { ParkingStatus } from '../types';

interface DynamicIslandProps {
  status: ParkingStatus;
}

const DynamicIsland: React.FC<DynamicIslandProps> = ({ status }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [elapsed, setElapsed] = useState<string>('00:00:00');

  useEffect(() => {
    if (!status.active || !status.createdAt) return;

    const timer = setInterval(() => {
      const diff = Date.now() - status.createdAt!;
      const hrs = Math.floor(diff / 3600000).toString().padStart(2, '0');
      const mins = Math.floor((diff % 3600000) / 60000).toString().padStart(2, '0');
      const secs = Math.floor((diff % 60000) / 1000).toString().padStart(2, '0');
      setElapsed(`${hrs}:${mins}:${secs}`);
    }, 1000);

    return () => clearInterval(timer);
  }, [status.active, status.createdAt]);

  const handleNavigate = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (status.lat && status.lng) {
      // Use Google Maps URL Scheme for universal navigation
      const url = `https://www.google.com/maps/dir/?api=1&destination=${status.lat},${status.lng}&travelmode=walking`;
      window.open(url, '_blank');
    } else {
      alert("GPS coordinates not found for this parking session.");
    }
  };

  return (
    <div className="fixed top-4 left-0 right-0 flex justify-center z-50 pointer-events-none">
      <div 
        onClick={() => setIsExpanded(!isExpanded)}
        className={`
          pointer-events-auto cursor-pointer transition-all duration-500 ease-in-out bg-[#0A0A0A] text-white flex items-center justify-between px-4 overflow-hidden shadow-2xl
          ${isExpanded ? 'island-expanded scale-100' : 'island-collapsed scale-100'}
        `}
      >
        {!isExpanded ? (
          <div className="flex items-center justify-center w-full space-x-2 text-xs font-semibold">
            <div className={`w-2 h-2 rounded-full ${status.active ? 'bg-parkq-yellow animate-pulse' : 'bg-green-500'}`}></div>
            <span>{status.active ? `Parked: ${elapsed}` : 'Safe & Ready'}</span>
          </div>
        ) : (
          <div className="w-full flex items-center justify-between p-2">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Active Parking</span>
              <span className="text-xl font-bold parkq-yellow">{elapsed}</span>
              <span className="text-sm text-gray-300">{status.floor || 'N/A'} • {status.pillar || 'N/A'}</span>
            </div>
            <div className="flex flex-col items-end">
                <span className="text-[10px] text-gray-400 uppercase font-bold">Location</span>
                <span className="text-sm font-semibold truncate max-w-[120px]">{status.location || 'Unknown'}</span>
                <button 
                  onClick={handleNavigate}
                  className="mt-1 px-3 py-1 bg-parkq-yellow text-black text-[10px] font-bold rounded-full hover:scale-105 transition-transform"
                >
                  NAVIGATE
                </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DynamicIsland;
