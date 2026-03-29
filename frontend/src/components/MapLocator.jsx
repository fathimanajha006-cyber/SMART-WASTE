import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, LayersControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Navigation, Plus, BadgeCheck, ShieldAlert } from 'lucide-react';
import axios from 'axios';
import L from 'leaflet';
import 'leaflet.heat'; // Heatmap plugin
import AddPlaceForm from './AddPlaceForm';

// Custom icons
const getIcon = (status, isPartner) => {
    let color = "#10b981"; 
    if (status === 'pending') color = "#f59e0b";
    if (status === 'low_trust') color = "#ef4444";
    if (isPartner) color = "#8b5cf6";

    return new L.DivIcon({
        className: 'custom-div-icon',
        html: `<div style="background-color:${color}; width:20px; height:20px; border:2px solid white; border-radius:50%; box-shadow:0 2px 4px rgba(0,0,0,0.3);"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
    });
};

function HeatLayer({ data }) {
    const map = useMap();
    useEffect(() => {
        if (!data || data.length === 0) return;
        const heat = L.heatLayer(data, { radius: 25, blur: 15, maxZoom: 17 }).addTo(map);
        return () => { if (map.hasLayer(heat)) map.removeLayer(heat); };
    }, [data, map]);
    return null;
}

export default function MapLocator() {
  const [position, setPosition] = useState(null);
  const [centers, setCenters] = useState([]);
  const [heatmapData, setHeatmapData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(pos => {
          const { latitude, longitude } = pos.coords;
          setPosition([latitude, longitude]);
          refreshData(latitude, longitude);
      });
    }
  }, []);

  const refreshData = async (lat, lng) => {
    try {
      setLoading(true);
      const [placesRes, heatRes] = await Promise.all([
          axios.get(`/recycling-centers?lat=${lat}&lng=${lng}`),
          axios.get(`/heatmap`)
      ]);
      setCenters(placesRes.data);
      setHeatmapData(heatRes.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  if (!position) return <div className="p-8 text-center text-slate-500 animate-pulse font-black">Triangulating verified location...</div>;

  return (
    <div className="flex flex-col gap-4 bg-white rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-slate-100 flex-1 relative">
      <div className="p-5 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white flex justify-between items-center shadow-md z-10">
        <div>
           <h2 className="font-black text-xl flex items-center gap-2">
             <MapPin size={22} className="text-emerald-400 animate-bounce" />
             Disposal Map
           </h2>
           <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase mt-0.5">Live Intelligence</p>
        </div>
        <button 
           onClick={() => setShowAddForm(!showAddForm)}
           className={`p-3 rounded-xl shadow-lg transform transition active:scale-95 flex items-center gap-2 text-sm font-black
             ${showAddForm ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white hover:bg-emerald-400'}`}
        >
          {showAddForm ? 'Close' : <><Plus size={20} /> Add Spot</>}
        </button>
      </div>

      <div className="flex-1 w-full relative min-h-[500px]">
        {showAddForm ? (
           <div className="p-6 h-full overflow-y-auto bg-white/95 backdrop-blur-sm">
              <h2 className="text-2xl font-black text-slate-800 mb-6 flex items-center gap-2"><Plus size={24} className="text-emerald-500" /> New Hub</h2>
              <AddPlaceForm onComplete={() => {setShowAddForm(false); refreshData(position[0], position[1]);}} />
           </div>
        ) : (
           <MapContainer center={position} zoom={13} className="w-full h-full z-0">
             <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
             <HeatLayer data={heatmapData} />
             
             {centers.map(center => (
                <Marker 
                    key={center.id} 
                    position={[center.lat, center.lng]} 
                    icon={getIcon(center.status, center.isPartner)}
                >
                  <Popup>
                    <div className="flex flex-col gap-2 min-w-[180px]">
                      <h3 className="font-black text-slate-800">{center.name}</h3>
                      <div className="text-[10px] text-slate-500 font-bold flex justify-between">
                         <span>Trust: {center.trustScore}%</span>
                         <span>Usage: {center.usageCount}</span>
                      </div>
                      <a 
                          href={`https://www.google.com/maps/dir/?api=1&destination=${center.lat},${center.lng}`} 
                          target="_blank" 
                          rel="noreferrer"
                          className="bg-slate-900 text-white p-2 rounded-lg flex items-center justify-center gap-2 text-xs font-bold"
                      >
                          <Navigation size={14} /> Directions
                      </a>
                    </div>
                  </Popup>
                </Marker>
             ))}
             
             <Marker position={position} opacity={0.4} />
           </MapContainer>
        )}
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur px-4 py-2 rounded-full shadow-xl border border-white z-[1000] flex items-center gap-4">
         <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
            <span className="text-[8px] font-black uppercase text-slate-600">Verified</span>
         </div>
         <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-amber-500"></div>
            <span className="text-[8px] font-black uppercase text-slate-600">New</span>
         </div>
      </div>
    </div>
  );
}
