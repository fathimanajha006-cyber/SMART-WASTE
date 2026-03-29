import React, { useEffect } from 'react';
import { useUserStore } from '../store/userStore';
import { Trophy, Gift, Target, AlertCircle, Leaf, Zap, Trees } from 'lucide-react';
import toast from 'react-hot-toast';

export default function RewardsDashboard() {
  const { points, badge, refreshUserData, redeemReward, rewardsClaimed, scans, impact_kg } = useUserStore();
  const GOAL = 20000;
  const progress = Math.min((points / GOAL) * 100, 100);

  useEffect(() => {
    refreshUserData();
  }, [refreshUserData]);

  const handleRedeem = async () => {
    toast.loading("Processing reward...", { id: "redeem" });
    const res = await redeemReward();
    if (res.success) {
      toast.success(res.message, { id: "redeem" });
    } else {
      toast.error(res.message, { id: "redeem" });
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-lg mx-auto bg-white/80 backdrop-blur-xl p-6 rounded-3xl shadow-xl border border-slate-100">
      
      {/* Header and Badge */}
      <div className="text-center mb-4">
        <h2 className="text-2xl font-black text-slate-800 flex items-center justify-center gap-2">
          <Trophy className="text-amber-500" size={28} />
          Your Eco Score
        </h2>
        <div className="mt-4 inline-flex items-center gap-2 bg-gradient-to-r from-emerald-100 to-teal-100 px-4 py-2 rounded-full border border-emerald-200 shadow-sm">
          <span className="font-bold text-emerald-800 uppercase tracking-wider text-sm">Badge:</span>
          <span className="text-xl">{badge}</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 shadow-inner">
        <div className="flex justify-between items-end mb-2">
          <span className="text-emerald-600 font-bold text-3xl">{points.toLocaleString()} <span className="text-sm text-slate-500 font-normal">pts</span></span>
          <span className="text-slate-400 font-medium">{GOAL.toLocaleString()}</span>
        </div>
        
        <div className="w-full bg-slate-200 rounded-full h-4 relative overflow-hidden">
          <div 
            className="bg-gradient-to-r from-emerald-400 to-teal-500 h-4 rounded-full transition-all duration-1000 ease-out relative"
            style={{ width: `${progress}%` }}
          >
            {/* Shimmer effect */}
             <div className="absolute inset-0 bg-white/20 w-1/2 -skew-x-12 translate-x-full animate-[shimmer_2s_infinite]"></div>
          </div>
        </div>
        <p className="text-center text-sm text-slate-500 mt-3 flex items-center justify-center gap-1">
          <Target size={14} /> Scan waste correctly to earn points!
        </p>

        {progress >= 100 && (
          <button
            onClick={handleRedeem}
            className="mt-6 w-full py-4 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-orange-500 text-amber-950 font-black rounded-xl shadow-[0_4px_15px_rgba(251,191,36,0.5)] transform hover:-translate-y-1 transition-all flex items-center justify-center gap-2 text-lg"
          >
            <Gift size={24} />
            Unlock Eco Voucher
          </button>
        )}
      </div>

      {/* Eco Impact Stats */}
      <div className="grid grid-cols-2 gap-3">
         <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100 flex flex-col gap-1 items-center justify-center text-center">
            <Leaf size={20} className="text-emerald-500 mb-1" />
            <span className="text-[10px] uppercase font-black text-emerald-800 tracking-widest">Plastic Diverted</span>
            <span className="text-2xl font-black text-emerald-900">{impact_kg?.plastic?.toFixed(2) || '0.00'} <span className="text-xs font-bold text-emerald-500 uppercase">kg</span></span>
         </div>
         <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex flex-col gap-1 items-center justify-center text-center">
            <Zap size={20} className="text-blue-500 mb-1" />
            <span className="text-[10px] uppercase font-black text-blue-800 tracking-widest">Energy Saved</span>
            <span className="text-2xl font-black text-blue-900">{(points * 0.05).toFixed(1)} <span className="text-xs font-bold text-blue-500 uppercase">mj</span></span>
         </div>
         <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 col-span-2 flex items-center justify-between px-6">
            <div className="flex items-center gap-3">
               <Trees className="text-amber-600" size={24} />
               <div className="flex flex-col">
                  <span className="text-[10px] uppercase font-black text-amber-800 tracking-widest">Community Verification</span>
                  <span className="text-xs font-bold text-amber-900">Verified {scans?.length || 0} real disposals</span>
               </div>
            </div>
            <span className="text-xl font-black text-amber-900">{(points / 1000).toFixed(1)} <span className="text-xs font-bold text-amber-500 uppercase">CO2 Savings</span></span>
         </div>
      </div>

      {/* Reward History */}
      {rewardsClaimed && rewardsClaimed.length > 0 && (
        <div className="mt-4">
          <h3 className="font-bold text-slate-700 mb-3 flex items-center gap-2">
            <Gift size={18}/> Your Vouchers
          </h3>
          <div className="flex flex-col gap-2">
             {rewardsClaimed.map((reward, i) => (
                <div key={i} className="bg-emerald-50 border border-emerald-200 p-3 rounded-lg flex justify-between items-center">
                   <div className="flex flex-col">
                      <span className="text-xs text-emerald-600 font-medium">Coupon Code</span>
                      <strong className="text-lg font-mono text-emerald-900">{reward.voucher}</strong>
                   </div>
                   <span className="text-xs text-slate-500">{new Date(reward.date).toLocaleDateString()}</span>
                </div>
             ))}
          </div>
        </div>
      )}

      {/* Recent Scans */}
      {scans && scans.length > 0 && (
        <div className="mt-2">
          <h3 className="font-bold text-slate-700 mb-3 text-sm uppercase tracking-wider">Recent Scans</h3>
          <ul className="space-y-2">
             {scans.slice(-3).reverse().map((scan, i) => (
                <li key={i} className="flex justify-between items-center text-sm py-2 border-b border-slate-50 last:border-0 text-slate-600">
                   <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-400"></span>{scan.category}</span>
                   <span className="font-bold text-emerald-500">+{scan.points_earned}</span>
                </li>
             ))}
          </ul>
        </div>
      )}

    </div>
  );
}
