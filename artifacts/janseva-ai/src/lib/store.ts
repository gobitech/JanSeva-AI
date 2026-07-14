import { create } from 'zustand';

interface StoreState {
  profileId: string | null;
  setProfileId: (id: string | null) => void;
}

export const useStore = create<StoreState>((set) => ({
  profileId: localStorage.getItem('janseva_profileId'),
  setProfileId: (id) => {
    if (id) {
      localStorage.setItem('janseva_profileId', id);
    } else {
      localStorage.removeItem('janseva_profileId');
    }
    set({ profileId: id });
  },
}));
