import { create } from "zustand";
import { DEMO_PROFILE, isDemoMode } from "@/lib/demo";
import { queryClient } from "@/lib/query-client";
import { profileApi } from "@/lib/queries";
import type { Profile } from "@/lib/types";

type ProfileState = {
  profile: Profile | null;
  isLoading: boolean;
  hydrated: boolean;
  hydrate: (force?: boolean) => Promise<Profile | null>;
  setProfile: (profile: Profile | null) => void;
  updateProfile: (patch: Partial<Profile>) => Promise<Profile>;
};

let inflight: Promise<Profile | null> | null = null;

function cacheProfile(profile: Profile | null) {
  queryClient.setQueryData(["me"], profile);
}

export const useProfileStore = create<ProfileState>((set, get) => ({
  profile: isDemoMode ? DEMO_PROFILE : null,
  isLoading: !isDemoMode,
  hydrated: isDemoMode,

  setProfile: (profile) => {
    cacheProfile(profile);
    set({ profile, isLoading: false, hydrated: true });
  },

  hydrate: async (force = false) => {
    if (isDemoMode) {
      get().setProfile(DEMO_PROFILE);
      return DEMO_PROFILE;
    }
    if (get().hydrated && !force) return get().profile;
    if (inflight && !force) return inflight;

    inflight = (async () => {
      set({ isLoading: true });
      try {
        const profile = await profileApi.get();
        get().setProfile(profile);
        return profile;
      } catch {
        get().setProfile(null);
        return null;
      }
    })();

    try {
      return await inflight;
    } finally {
      inflight = null;
    }
  },

  updateProfile: async (patch) => {
    const profile = await profileApi.update(patch);
    get().setProfile(profile);
    return profile;
  },
}));
