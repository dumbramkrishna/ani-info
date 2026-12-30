import type { FuzzyDate } from '#src/lib/dates';

export type MediaType = 'ANIME' | 'MANGA';

export interface Title {
    romaji: string | null;
    english: string | null;
    native: string | null;
}

/** The fields that menus, lists and autocomplete need. */
export interface MediaSummary {
    id: number;
    type: MediaType;
    isAdult: boolean;
    siteUrl: string;
    title: Title;
    format: string | null;
    startDate: { year: number | null };
}

export interface MediaListItem extends MediaSummary {
    averageScore: number | null;
    episodes: number | null;
    chapters: number | null;
    status: string | null;
    genres: string[];
    coverImage: { large: string };
}

export interface Media extends MediaSummary {
    idMal: number | null;
    status: string | null;
    description: string | null;
    episodes: number | null;
    duration: number | null;
    chapters: number | null;
    volumes: number | null;
    source: string | null;
    season: string | null;
    seasonYear: number | null;
    averageScore: number | null;
    genres: string[];
    bannerImage: string | null;
    coverImage: { extraLarge: string; color: string | null };
    startDate: FuzzyDate;
    endDate: FuzzyDate;
    nextAiringEpisode: { episode: number; airingAt: number } | null;
    trailer: { id: string; site: string } | null;
    studios: { nodes: { name: string; siteUrl: string }[] };
    staff: { edges: { role: string; node: { name: { full: string }; siteUrl: string } }[] };
    relations: { edges: { relationType: string; node: MediaSummary }[] };
}

export interface Character {
    id: number;
    siteUrl: string;
    name: { full: string; native: string | null; alternative: string[] };
    image: { large: string };
    description: string | null;
    gender: string | null;
    age: string | null;
    dateOfBirth: FuzzyDate;
    favourites: number;
    media: { nodes: MediaSummary[] };
}

export interface Studio {
    id: number;
    name: string;
    siteUrl: string;
    favourites: number;
    isAnimationStudio: boolean;
    media: { nodes: MediaListItem[] };
}

export interface Airing {
    episode: number;
    airingAt: number;
    media: MediaSummary;
}

export interface Suggestion {
    id: number;
    label: string;
}
