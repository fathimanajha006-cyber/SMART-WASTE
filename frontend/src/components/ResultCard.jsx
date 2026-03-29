import React from 'react';
import { Info, Recycle, Leaf, AlertTriangle, Trash2 } from 'lucide-react';

export default function ResultCard({ result, image }) {
  const { category, confidence, disposal, suggestions, icon, points_awarded, reason, status, source, verified, nearest_centers } = result;

  // Confidence styling
  const pct = Math.round(confidence * 100);
  let pctColor = "text-emerald-500 bg-emerald-100";
  if (pct < 60) pctColor = "text-amber-500 bg-amber-100";
  if (pct < 30) pctColor = "text-red-500 bg-red-100";

  return (
    <div className="flex flex-col gap-6">
      
      {/* Category Header */}
      <div className="flex items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-3xl shadow-inner">
          {icon}
        </div>
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800">{category}</h2>
          <div className="flex items-center gap-2 mt-1">
            <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${pctColor}`}>
              {pct}% {verified ? 'Verified' : status}
            </span>
            {points_awarded > 0 && (
              <span className="px-2 py-0.5 rounded-md text-xs font-bold text-amber-600 bg-amber-100 flex items-center gap-1">
                +{points_awarded} pts
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Disposal Guide */}
      <div className="bg-gradient-to-br from-emerald-500 to-teal-500 p-5 rounded-2xl text-white shadow-lg shadow-emerald-500/20">
        <h3 className="font-bold text-emerald-50 mb-1 flex items-center gap-2 text-[8px] uppercase tracking-widest bg-white/10 w-fit px-2 py-0.5 rounded-full">
           INTERNAL NEURAL ANALYSIS
        </h3>
        <p className="text-emerald-50/80 text-[10px] italic mb-4 leading-normal mt-2">
           {source} identified potential matches.
        </p>
        <h3 className="font-bold text-emerald-50 mb-2 flex items-center gap-2">
          <Info size={18} />
          Recommended Disposal
        </h3>
        <p className="text-white text-lg font-medium leading-relaxed">
          {disposal}
        </p>
      </div>

      {/* Nearest Centers */}
      {nearest_centers && nearest_centers.length > 0 && (
         <div className="bg-slate-100 p-4 rounded-2xl border border-slate-200">
            <h4 className="text-[12px] font-black uppercase text-slate-800 tracking-widest mb-3 flex items-center gap-2">
               <Map size={16} className="text-emerald-600" />
               Nearest Disposal Facilities
            </h4>
            <div className="flex flex-col gap-2">
               {nearest_centers.map((center, idx) => (
                  <div key={idx} className="bg-white p-3 rounded-xl border border-slate-200 flex justify-between items-center group hover:shadow-md transition-all">
                     <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-black text-slate-900 leading-tight">{center.name}</span>
                        <span className="text-[10px] text-slate-500 font-medium">{center.address}</span>
                     </div>
                     <div className="flex flex-col items-end gap-1">
                        <span className="text-[11px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">{center.distance_km} km</span>
                        <a 
                           href={`https://www.google.com/maps/dir/?api=1&destination=${center.lat},${center.lng}`}
                           target="_blank"
                           rel="noreferrer"
                           className="text-[9px] font-bold text-slate-400 hover:text-emerald-500 transition-colors uppercase flex items-center gap-1"
                        >
                           <Navigation size={10} /> Navigate
                        </a>
                     </div>
                  </div>
               ))}
            </div>
         </div>
      )}

      {/* Suggestions List */}
      {suggestions && suggestions.length > 0 && (
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-3 text-sm uppercase tracking-wider">Eco Tips</h3>
          <ul className="space-y-3">
            {suggestions.map((suggestion, index) => (
              <li key={index} className="flex items-start gap-3 text-slate-600">
                <span className="mt-0.5 text-emerald-500"><Leaf size={16} /></span>
                <span className="leading-snug">{suggestion}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
