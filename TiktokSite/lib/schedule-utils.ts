const FREQUENCY_DAYS: Record<string, number> = {
  daily: 1,
  every_2_days: 2,
  every_3_days: 3,
  weekly: 7,
};

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function getParts(date: Date, tz: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return { year: get("year"), month: get("month"), day: get("day"), hours: get("hour"), minutes: get("minute") };
}

/**
 * Convert a local wall-clock time (year/month/day H:M in tz) to a UTC Date.
 * Uses the Intl offset trick — correct across DST boundaries.
 */
function localToUtc(year: number, month: number, day: number, hours: number, minutes: number, tz: string): Date {
  const naive = new Date(`${year}-${pad(month)}-${pad(day)}T${pad(hours)}:${pad(minutes)}:00Z`);
  const tzParts = getParts(naive, tz);
  const tzAsUtc = new Date(
    `${tzParts.year}-${pad(tzParts.month)}-${pad(tzParts.day)}T${pad(tzParts.hours)}:${pad(tzParts.minutes)}:00Z`,
  );
  const offsetMs = naive.getTime() - tzAsUtc.getTime();
  return new Date(naive.getTime() + offsetMs);
}

/**
 * Calculate the initial nextRunAt when creating a schedule.
 * If the target time today (in tz) is already past → schedule for tomorrow.
 */
export function calculateInitialNextRunAt(time: string, timezone: string): Date {
  const [hours, minutes] = time.split(":").map(Number);
  const now = new Date();
  const local = getParts(now, timezone);

  let targetUtc = localToUtc(local.year, local.month, local.day, hours, minutes, timezone);

  if (targetUtc.getTime() <= now.getTime()) {
    // already past today → tomorrow
    targetUtc = new Date(targetUtc.getTime() + 24 * 60 * 60 * 1000);
  }

  return targetUtc;
}

/**
 * Calculate the next nextRunAt after a schedule has just fired.
 * Advances by frequency days from the current nextRunAt.
 */
export function calculateNextRunAt(frequency: string, time: string, timezone: string, fromDate: Date): Date {
  const days = FREQUENCY_DAYS[frequency] ?? 1;
  const [hours, minutes] = time.split(":").map(Number);

  // Advance fromDate by N days and pick the H:M in tz
  const advanced = new Date(fromDate.getTime() + days * 24 * 60 * 60 * 1000);
  const local = getParts(advanced, timezone);

  return localToUtc(local.year, local.month, local.day, hours, minutes, timezone);
}

export const VALID_FREQUENCIES = ["daily", "every_2_days", "every_3_days", "weekly"] as const;
