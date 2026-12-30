export const SEASONS = ['WINTER', 'SPRING', 'SUMMER', 'FALL'] as const;
export type Season = (typeof SEASONS)[number];

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;

export const DAY_SECONDS = 86_400;

export interface FuzzyDate {
    year: number | null;
    month: number | null;
    day: number | null;
}

// 1970-01-01 was a Thursday
const EPOCH_WEEKDAY = 4;
const MONTHS_PER_SEASON = 3;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function currentSeason(now = new Date()): { season: Season; year: number } {
    const season = SEASONS[Math.floor(now.getUTCMonth() / MONTHS_PER_SEASON)] ?? 'WINTER';
    return { season, year: now.getUTCFullYear() };
}

/** Whole UTC days since 1970, small enough to pack into a custom id. */
export function epochDay(now = new Date()): number {
    return Math.floor(now.getTime() / 1000 / DAY_SECONDS);
}

/** The next day that falls on `weekday` (0 is Sunday), today included. */
export function nextWeekday(weekday: number, today = epochDay()): number {
    const current = (today + EPOCH_WEEKDAY) % 7;
    return today + ((weekday - current + 7) % 7);
}

/** AniList leaves out the parts of a date it doesn't know. */
export function formatFuzzyDate({ year, month, day }: FuzzyDate): string | null {
    if (!year) return null;
    if (!month) return `${year}`;
    if (!day) return `${MONTHS[month - 1]} ${year}`;

    // noon keeps the date the same in nearly every timezone
    const seconds = Date.UTC(year, month - 1, day, 12) / 1000;
    return `<t:${seconds}:R> (${MONTHS[month - 1]} ${day}, ${year})`;
}
