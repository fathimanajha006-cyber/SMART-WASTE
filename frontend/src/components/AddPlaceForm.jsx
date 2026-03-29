import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MapPin, Plus, Check } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AddPlaceForm({ onComplete }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('Recycling Center');
  const [wasteTypes, setWasteTypes] = useState('');
  const [coords, setCoords] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (navigator.geolocation) {
       navigator.geolocation.getCurrentPosition(pos => {
          setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
       });
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !coords) return;
    setSubmitting(true);
    
    try {
      await axios.post(`/places?name=${name}&type=${type}&lat=${coords.lat}&lng=${coords.lng}&wasteTypes=${wasteTypes}`);
      toast.success("Place added! Pending community verification.", { icon: "🌱" });
      onComplete();
    } catch (e) {
      toast.error("Failed to add place.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 p-2 animate-in slide-in-from-right-4 duration-500">
      <div>
        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Place Name</label>
        <input 
          type="text" 
          value={name} 
          onChange={e => setName(e.target.value)}
          placeholder="e.g. Sunnyvale Scrap Shop"
          className="w-full p-4 mt-1 rounded-2xl border-2 border-slate-100 outline-none focus:border-emerald-500 transition-all font-bold text-slate-700 bg-slate-50"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
         <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Facility Type</label>
            <select 
               value={type} 
               onChange={e => setType(e.target.value)}
               className="w-full p-4 mt-1 rounded-2xl border-2 border-slate-100 bg-slate-50 font-bold text-slate-700 focus:border-emerald-500 outline-none"
            >
               <option>Recycling Center</option>
               <option>Scrap Shop</option>
               <option>Compost Site</option>
               <option>Biogas Plant</option>
            </select>
         </div>
         <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Waste Types</label>
            <input 
               type="text" 
               value={wasteTypes} 
               onChange={e => setWasteTypes(e.target.value)}
               placeholder="Plastic, Metal..."
               className="w-full p-4 mt-1 rounded-2xl border-2 border-slate-100 bg-slate-50 font-bold text-slate-700 focus:border-emerald-500 outline-none"
            />
         </div>
      </div>

      <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 text-[10px] text-amber-700 font-medium italic">
         * Your current GPS location will be linked to this facility. Please ensure you are standing at the location.
      </div>

      <button
        type="submit"
        disabled={submitting || !coords}
        className="w-full py-5 bg-emerald-600 text-white font-black rounded-2xl shadow-xl shadow-emerald-100 hover:-translate-y-1 transition-all flex items-center justify-center gap-2"
      >
        {submitting ? "Submitting..." : <><Plus size={20} /> Add to Live Map</>}
      </button>
    </form>
  );
}
