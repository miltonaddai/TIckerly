import { useShallow } from "zustand/react/shallow";
import { useProfileStore } from "@/stores/profile";

export function useProfile() {
  return useProfileStore(
    useShallow((state) => ({
      profile: state.profile,
      isLoading: state.isLoading,
      updateProfile: state.updateProfile,
    })),
  );
}
