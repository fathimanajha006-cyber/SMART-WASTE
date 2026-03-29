import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Camera, CheckCircle, Info } from 'lucide-react';
import toast from 'react-hot-toast';

export default function DisposalLogger({ userId, onComplete }) {
  const [centers, setCenters] = useState([]);
  const [selectedCenter, setSelectedCenter] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [coords, setCoords] = useState(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(pos => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        fetchCenters(pos.coords.latitude, pos.coords.longitude);
      });
    }
  }, []);

  const fetchCenters = async (lat, lng) => {
    try {
      const { data } = await axios.get(`/recycling-centers?lat=${lat}&lng=${lng}`);
      setCenters(data);
    } catch (e) { console.error(e); }
  };

  const handleUpload = async () => {
    if (!selectedCenter || !file || !coords) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('userId', userId);
    formData.append('placeId', selectedCenter);
    formData.append('lat', coords.lat);
    formData.append('lng', coords.lng);

    try {
      await axios.post('/verify-disposal', formData);
      toast.success("Disposal Verified! +200 Points", { icon: "📈" });
      onComplete();
    } catch (e) {
      toast.error("Verification failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-500">
      <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 flex items-start gap-3">
        <Info className="text-emerald-500 mt-1" size={18} />
        <p className="text-sm text-emerald-800">
          <strong>Verify your action:</strong> Select the center you are at and take a photo of the waste being disposed.
        </p>
      </div>

      <select 
        value={selectedCenter} 
        onChange={e => setSelectedCenter(e.target.value)}
        className="w-full p-4 rounded-xl border-2 border-slate-200 outline-none focus:border-emerald-500 transition-all font-medium"
      >
        <option value="">Select Nearest Center...</option>
        {centers.map(c => (
          <option key={c.id} value={c.id}>{c.name} ({c.distance_km}km)</option>
        ))}
      </select>

      <div className="relative h-40 group cursor-pointer" onClick={() => document.getElementById('proof-cam').click()}>
        <input 
            id="proof-cam" 
            type="file" 
            accept="image/*" 
            capture="environment" 
            className="hidden" 
            onChange={e => setFile(e.target.files[0])}
        />
        <div className={`w-full h-full rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 transition-all
            ${file ? 'border-emerald-500 bg-emerald-50' : 'border-slate-300 bg-slate-50 group-hover:border-slate-400 group-hover:bg-slate-100'}`}>
          {file ? (
             <><CheckCircle className="text-emerald-500" size={32} /> <span className="text-emerald-700 font-bold text-sm">Photo Captured!</span></>
          ) : (
             <><Camera className="text-slate-400" size={32} /> <span className="text-slate-500 font-medium">Capture Proof Photo</span></>
          )}
        </div>
      </div>

      <button
        onClick={handleUpload}
        disabled={!selectedCenter || !file || loading}
        className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all
          ${!selectedCenter || !file || loading 
            ? 'bg-slate-200 text-slate-400' 
            : 'bg-emerald-600 text-white shadow-lg shadow-emerald-200 hover:-translate-y-1'}`}
      >
        {loading ? "Verifying..." : "Confirm Verified Disposal"}
      </button>
    </div>
  );
}
