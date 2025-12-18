
import React from 'react';
import { Vehicle } from '../types';

interface VehicleCardProps {
  vehicle: Vehicle;
  onSelect?: (id: string) => void;
}

const VehicleCard: React.FC<VehicleCardProps> = ({ vehicle, onSelect }) => {
  const isExpiringSoon = (dateStr: string) => {
    const date = new Date(dateStr);
    const diff = date.getTime() - Date.now();
    return diff < 30 * 24 * 60 * 60 * 1000; // 30 days
  };

  const prbExpired = isExpiringSoon(vehicle.prbDate);
  const insExpired = isExpiringSoon(vehicle.insDate);

  return (
    <div 
      onClick={() => onSelect?.(vehicle.id)}
      className="glass rounded-3xl p-5 mb-4 shadow-sm border-l-4 border-parkq-yellow active:scale-[0.98] transition-all cursor-pointer overflow-hidden relative"
    >
      <div className="flex space-x-4 relative z-10">
        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gray-200 flex-shrink-0 border border-white/50 shadow-inner">
          {vehicle.photoUrl ? (
            <img src={vehicle.photoUrl} alt={vehicle.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-100">
               <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>
            </div>
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start">
            <h3 className="text-xl font-bold text-gray-800 truncate">{vehicle.name}</h3>
            <div className="bg-[#0A0A0A] p-1.5 rounded-lg ml-2">
               <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" /></svg>
            </div>
          </div>
          <p className="text-xs font-mono bg-gray-100/80 inline-block px-2 py-0.5 rounded border border-gray-200 uppercase tracking-wider mt-1">{vehicle.plate}</p>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-3 mt-4 relative z-10">
        <div className={`p-2.5 rounded-2xl ${prbExpired ? 'bg-red-50/80' : 'bg-white/50'}`}>
          <p className="text-[9px] text-gray-500 font-bold uppercase">PRB Expiry</p>
          <p className={`text-[11px] font-semibold ${prbExpired ? 'text-red-600' : 'text-gray-700'}`}>{new Date(vehicle.prbDate).toLocaleDateString()}</p>
        </div>
        <div className={`p-2.5 rounded-2xl ${insExpired ? 'bg-red-50/80' : 'bg-white/50'}`}>
          <p className="text-[9px] text-gray-500 font-bold uppercase">Insurance</p>
          <p className={`text-[11px] font-semibold ${insExpired ? 'text-red-600' : 'text-gray-700'}`}>{new Date(vehicle.insDate).toLocaleDateString()}</p>
        </div>
      </div>
    </div>
  );
};

export default VehicleCard;
