import type { AssetClass, NotificationPrefs, Profile } from "../types";

/**
 * Single-user, in-memory profile. There are no accounts or sessions: every
 * request acts as this one user, and data lives for the lifetime of the API process.
 */

export const USER_ID = "00000000-0000-4000-8000-000000000001";

const ASSET_ORDER: AssetClass[] = ["stocks", "crypto", "futures", "options"];

export function normalizeAssetClasses(value: unknown): AssetClass[] {
  const list = Array.isArray(value) ? value : value ? [value] : [];
  const selected = ASSET_ORDER.filter((id) => list.includes(id));
  return selected.length ? selected : ["stocks"];
}

let profile: Profile = {
  id: USER_ID,
  firstName: "Demo",
  avatarUrl: null,
  assetClass: ["stocks"],
  experience: "just_starting",
  currency: "USD ($)",
  timezone: "Eastern Time (UTC-5)",
  linkedBrokers: 2,
  onboardingComplete: true,
};

let notifications: NotificationPrefs = {
  priceTargets: true,
  volumeSpikes: true,
  earnings: true,
  weeklyDigest: false,
};

export function getProfile(): Profile {
  return profile;
}

export function updateProfile(patch: Partial<Profile>): Profile {
  profile = {
    ...profile,
    ...patch,
    ...(patch.assetClass ? { assetClass: normalizeAssetClasses(patch.assetClass) } : {}),
  };
  return profile;
}

export function getNotifications(): NotificationPrefs {
  return notifications;
}

export function updateNotifications(prefs: NotificationPrefs): NotificationPrefs {
  notifications = prefs;
  return notifications;
}
