import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Camera, Image as ImageIcon, Map, Gift, ScanLine, Trophy, RefreshCw } from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';

import ImageUploader from './components/ImageUploader';
import ResultCard from './components/ResultCard';
import MapLocator from './components/MapLocator';
import RewardsDashboard from './components/RewardsDashboard';
import DisposalLogger from './components/DisposalLogger';
import { useUserStore } from './store/userStore';

export default function App() {
  const [activeTab, setActiveTab] = useState('scan');
  
  // Scanners states
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [showVerification, setShowVerification] = useState(false);

  // Global store
  const { userId, points, refreshUserData } = useUserStore();

  useEffect(() => {
    refreshUserData();
  }, [refreshUserData]);

  const handleImageSelect = (selectedFile, imagePreviewUrl) => {
    setFile(selectedFile);
    setPreview(imagePreviewUrl);
    setResult(null);
    setError(null);
  };

  const clearSelection = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setError(null);
  };

  const scanWaste = async () => {
    if (!file) return;

    setLoading(true);
    setError(null);

    // Get GPS coordinates for proximity bundling
    let gpsParams = '';
    if (navigator.geolocation) {
      try {
        const position = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { 
            timeout: 10000, 
            enableHighAccuracy: true 
          });
        });
        if (position) {
          gpsParams = `&lat=${position.coords.latitude}&lng=${position.coords.longitude}`;
        }
      } catch (e) { 
        // Code 2 is POSITION_UNAVAILABLE (common on desktops without GPS)
        if (e.code !== 2) {
            console.warn("GPS issue:", e.message); 
        }
      }
    }

    const formData = new FormData();
    formData.append('file', file);
    
    try {
      // Pass unique anonymous userId + GPS to bundle nearest centers
      const response = await axios.post(`/predict?userId=${userId}${gpsParams}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data', },
      });
      
      const newResult = response.data;
      if (newResult.error) {
           setError(newResult.error);
           toast.error(newResult.error);
           return;
      }
      setResult(newResult);
      
      // Sync local points store with server calculation
      if (newResult.points_awarded > 0) {
         toast.success(`Success! Gemini AI verified: +${newResult.points_awarded} Points!`, { icon: '🌟' });
         refreshUserData();
      }

    } catch (err) {
      console.error(err);
      setError('Failed to classify image. Please make sure the backend is running.');
      toast.error('Scan failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-200 font-sans text-slate-800 pb-24">
      <Toaster position="top-center" />

      {/* Top Navbar */}
      <header className="bg-white/70 backdrop-blur-md sticky top-0 z-50 shadow-sm border-b border-white">
         <div className="max-w-3xl mx-auto px-4 py-4 flex justify-between items-center">
            <h1 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">
               Smart Waste ♻️
            </h1>
            <div className="flex items-center gap-3">
               <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border border-slate-200 px-2 py-1 rounded-md">Offline Mode 🔌</span>
               <div className="bg-emerald-100 text-emerald-800 px-3 py-1.5 rounded-full font-bold text-sm shadow-inner cursor-pointer hover:bg-emerald-200 transition"
                    onClick={() => setActiveTab('rewards')}>
                  {points.toLocaleString()} pts
               </div>
            </div>
         </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-xl mx-auto px-4 py-8">
         {activeTab === 'scan' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="text-center mb-6">
                 <h2 className="text-3xl font-extrabold text-slate-800 mb-2">Classify Waste</h2>
                 <p className="text-slate-500">Snap a photo to see recycling instructions and earn points.</p>
               </div>

               <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-white/50 p-6 overflow-hidden">
                  {!result ? (
                    <div className="flex flex-col gap-6">
                      <ImageUploader 
                        onImageSelect={handleImageSelect} 
                        preview={preview}
                        onClear={clearSelection}
                      />

                      <button
                        onClick={scanWaste}
                        disabled={!file || loading}
                        className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-all duration-300 shadow-lg
                          ${!file || loading 
                            ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none' 
                            : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:shadow-emerald-500/30 hover:-translate-y-1'
                          }`}
                      >
                        {loading ? (<><RefreshCw className="animate-spin" /> Analyzing...</>) : (<>Scan Waste</>)}
                      </button>

                      {error && (
                        <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm border border-red-100 font-medium">
                          {error}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div>
                      {!showVerification ? (
                        <>
                          <ResultCard result={result} image={preview} />
                          
                          {/* User Confirmation Layer */}
                          {(!result.verified || result.category === "Uncertain") && (
                            <div className="mt-8 bg-amber-50 p-4 rounded-2xl border border-amber-100 text-amber-800">
                               <p className="font-bold mb-3 flex items-center gap-2 text-sm italic">
                                  🤔 Neural Engine is unsure ({result.status}). Correct if I'm wrong:
                               </p>
                               <div className="grid grid-cols-3 gap-2">
                                {["Plastic", "Paper", "Organic", "Metal", "Glass", "Hazardous"].map(cat => (
                                   <button 
                                      key={cat} 
                                      onClick={async () => {
                                         try {
                                            const res = await axios.post(`/confirm-prediction?userId=${userId}&category=${cat}`);
                                            setResult({...result, category: cat, verified: true, points_awarded: res.data.points_awarded, uncertain: false});
                                            toast.success(`Category corrected! +${res.data.points_awarded} Points! 🌱`);
                                            refreshUserData();
                                         } catch (e) { toast.error("Verification failed."); }
                                      }}
                                      className="bg-white p-2 rounded-lg text-xs font-bold border border-amber-200 hover:bg-amber-100 transition shadow-sm"
                                   >
                                      {cat}
                                   </button>
                                ))}
                               </div>
                            </div>
                          )}

                          <div className="flex flex-col gap-3 mt-8">
                             {result.category !== "Uncertain" && (
                                <button
                                  onClick={() => setShowVerification(true)}
                                  className="w-full py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-xl hover:-translate-y-1 transition-all"
                                >
                                  <ScanLine size={24} /> Log Real Disposal (+200)
                                </button>
                             )}

                             <button
                               onClick={() => setActiveTab('map')}
                               className="w-full py-3 rounded-2xl font-bold flex items-center justify-center gap-2 bg-slate-800 text-white shadow-xl hover:-translate-y-1 transition-all"
                             >
                               <Map size={20} /> Locate Centers
                             </button>

                             <button
                               onClick={clearSelection}
                               className="w-full py-3 rounded-2xl font-bold flex items-center justify-center gap-2 bg-white/50 border-2 border-slate-200 text-slate-600 hover:bg-white hover:border-slate-300 transition-all"
                             >
                               <RefreshCw size={18} /> New Scan
                             </button>
                          </div>
                        </>
                      ) : (
                        <div className="animate-in fade-in duration-500">
                           <h3 className="text-xl font-black text-slate-800 mb-4 underline decoration-emerald-500 underline-offset-4 decoration-4">Disposal Proof Linking</h3>
                           <DisposalLogger userId={userId} onComplete={() => {setShowVerification(false); clearSelection(); refreshUserData();}} />
                           <button 
                              onClick={() => setShowVerification(false)}
                              className="mt-6 w-full py-3 text-slate-500 font-bold hover:text-slate-800 transition underline underline-offset-2"
                           >
                              Go back to results
                           </button>
                        </div>
                      )}
                    </div>
                  )}
               </div>
            </div>
         )}

         {activeTab === 'map' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="text-center mb-6">
                 <h2 className="text-3xl font-extrabold text-slate-800 mb-2">Recycling Map</h2>
                 <p className="text-slate-500">Find the nearest facilities to drop off your waste.</p>
               </div>
               <MapLocator />
            </div>
         )}

         {activeTab === 'rewards' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
               <RewardsDashboard />
            </div>
         )}
      </main>

      {/* Bottom Tab Navigation */}
      <nav className="fixed bottom-0 w-full bg-white border-t border-slate-100 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] pb-safe pt-2 px-6 z-50">
         <div className="max-w-md mx-auto flex justify-between items-center mb-2">
            <button 
               onClick={() => setActiveTab('scan')}
               className={`flex flex-col items-center gap-1 p-2 min-w-[4rem] transition-colors ${activeTab === 'scan' ? 'text-emerald-500' : 'text-slate-400 hover:text-slate-600'}`}
            >
               <ScanLine size={24} className={activeTab === 'scan' ? 'fill-emerald-50' : ''} />
               <span className="text-[10px] font-bold uppercase tracking-wider">Scan</span>
            </button>
            
            <button 
               onClick={() => setActiveTab('map')}
               className={`flex flex-col items-center gap-1 p-2 min-w-[4rem] transition-colors ${activeTab === 'map' ? 'text-emerald-500' : 'text-slate-400 hover:text-slate-600'}`}
            >
               <Map size={24} className={activeTab === 'map' ? 'fill-emerald-50' : ''} />
               <span className="text-[10px] font-bold uppercase tracking-wider">Map</span>
            </button>
            
            <button 
               onClick={() => setActiveTab('rewards')}
               className={`flex flex-col items-center gap-1 p-2 min-w-[4rem] transition-colors ${activeTab === 'rewards' ? 'text-amber-500' : 'text-slate-400 hover:text-slate-600'}`}
            >
               <Gift size={24} className={activeTab === 'rewards' ? 'fill-amber-50' : ''} />
               <span className="text-[10px] font-bold uppercase tracking-wider">Rewards</span>
            </button>
         </div>
      </nav>

    </div>
  );
}
