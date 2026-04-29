export const PLAN_LIMITS = {
  free: {
    videosPerMonth: 2,
    maxDuration: 4,
    previewMode: false,
    scheduling: false,
    maxSchedules: 0,
    creativeProfile: false,
    maxProfiles: 0,
    customHashtags: false,
    maxTikTokAccounts: 1,
  },
  pro: {
    videosPerMonth: 25,
    maxDuration: 8,
    previewMode: true,
    scheduling: true,
    maxSchedules: 3,
    creativeProfile: true,
    maxProfiles: 5,
    customHashtags: true,
    maxTikTokAccounts: 1,
  },
  business: {
    videosPerMonth: 80,
    maxDuration: 8,
    previewMode: true,
    scheduling: true,
    maxSchedules: 999,
    creativeProfile: true,
    maxProfiles: 5,
    customHashtags: true,
    maxTikTokAccounts: 3,
  },
} as const;

export type PlanType = keyof typeof PLAN_LIMITS;

export function nextMonthStart(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
}
