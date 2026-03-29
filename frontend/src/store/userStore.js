import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import axios from 'axios';

export const useUserStore = create(
  persist(
    (set, get) => ({
      userId: uuidv4(),
      points: 0,
      badge: 'Beginner',
      rewardsClaimed: [],
      scans: [],
      impact_kg: {},
      
      refreshUserData: async () => {
        try {
          const { userId } = get();
          const { data } = await axios.get(`/user-score?userId=${userId}`);
          set({
            points: data.points,
            badge: data.badge,
            scans: data.scans,
            rewardsClaimed: data.rewardsClaimed
          });
        } catch (error) {
          console.error("Failed to fetch user data:", error);
        }
      },
      
      redeemReward: async () => {
        try {
          const { userId } = get();
          const { data } = await axios.post('/redeem-reward', { userId });
          if(data.success) {
            await get().refreshUserData();
          }
          return data;
        } catch (error) {
          return error.response?.data || { success: false, message: "Error redeeming" };
        }
      }
    }),
    {
      name: 'smart-waste-user',
    }
  )
);
