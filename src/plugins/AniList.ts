import { Plugin } from '@seedcord/http';

import { describe, displayTitle, onlyAdult } from '#src/anilist/media';
import * as queries from '#src/anilist/queries';
import { DAY_SECONDS } from '#src/lib/dates';
import { truncate } from '#src/lib/text';
import { AniListBusy, AniListDown } from '#src/notices';

import type {
    Airing,
    Character,
    Media,
    MediaListItem,
    MediaSummary,
    MediaType,
    Studio,
    Suggestion,
    Title
} from '#src/anilist/types';
import type { Season } from '#src/lib/dates';

const ENDPOINT = 'https://graphql.anilist.co';
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const LONG = 21_600_000;

const COMMAND_TIMEOUT = 8000;
// Discord drops an autocomplete answer after three seconds
const SUGGEST_TIMEOUT = 2200;

const RATE_LIMITED = 429;
const NOT_FOUND = 404;
const DEFAULT_RETRY_SECONDS = 60;
const MAX_AIRING_PAGES = 4;
const API_PAGE = 25;
const CHOICE_LENGTH = 100;
const MAX_CHOICES = 25;

type Variables = Record<string, string | number | boolean | undefined>;

interface RequestOptions {
    ttl: number;
    timeout?: number;
}

interface SuggestedCharacter {
    id: number;
    name: { full: string };
    media: { nodes: { isAdult: boolean; title: Title }[] };
}

interface SuggestedStudio {
    id: number;
    name: string;
    media: { nodes: { isAdult: boolean }[] };
}

export interface MediaPage {
    items: MediaListItem[];
    hasNext: boolean;
}

export type MediaListFilter =
    | { sort: 'TRENDING_DESC'; type: MediaType }
    | { sort: 'POPULARITY_DESC'; type: 'ANIME'; season: Season; seasonYear: number };

/** Reads AniList, and keeps every answer in `core.kv` because the API allows few requests a minute. */
export class AniList extends Plugin {
    private blockedUntil = 0;

    public async mediaById(id: number): Promise<Media | null> {
        const data = await this.request<{ Media: Media | null }>(queries.MEDIA_BY_ID, { id }, { ttl: HOUR });
        return data?.Media ?? null;
    }

    public async searchMedia(
        search: string,
        type: MediaType,
        allowAdult: boolean
    ): Promise<{ media: Media; matches: MediaSummary[] } | null> {
        const data = await this.request<{ best: { media: Media[] }; matches: { media: MediaSummary[] } }>(
            queries.MEDIA_SEARCH,
            { search, type, isAdult: allowAdult ? undefined : false },
            { ttl: HOUR }
        );
        const media = data?.best.media[0];
        return media ? { media, matches: data.matches.media } : null;
    }

    public async characterById(id: number): Promise<Character | null> {
        const data = await this.request<{ Character: Character | null }>(
            queries.CHARACTER_BY_ID,
            { id },
            { ttl: LONG }
        );
        return data?.Character ?? null;
    }

    public async searchCharacters(search: string): Promise<Character[]> {
        const data = await this.request<{ Page: { characters: Character[] } }>(
            queries.CHARACTER_SEARCH,
            { search },
            { ttl: LONG }
        );
        return data?.Page.characters ?? [];
    }

    public async studioById(id: number): Promise<Studio | null> {
        const data = await this.request<{ Studio: Studio | null }>(queries.STUDIO_BY_ID, { id }, { ttl: LONG });
        return data?.Studio ?? null;
    }

    public async searchStudios(search: string): Promise<Studio[]> {
        const data = await this.request<{ Page: { studios: Studio[] } }>(
            queries.STUDIO_SEARCH,
            { search },
            { ttl: LONG }
        );
        return data?.Page.studios ?? [];
    }

    /** One page of a list, cut from AniList's larger pages so that most page turns come from the cache. */
    public async mediaPage(filter: MediaListFilter, page: number, perPage: number): Promise<MediaPage> {
        const pagesPerRequest = Math.floor(API_PAGE / perPage);
        const data = await this.request<{ Page: { pageInfo: { hasNextPage: boolean }; media: MediaListItem[] } }>(
            queries.MEDIA_LIST,
            { ...filter, page: Math.floor(page / pagesPerRequest) + 1 },
            { ttl: HOUR }
        );
        if (!data) return { items: [], hasNext: false };

        const start = (page % pagesPerRequest) * perPage;
        const { media, pageInfo } = data.Page;
        return {
            items: media.slice(start, start + perPage),
            hasNext: start + perPage < media.length || pageInfo.hasNextPage
        };
    }

    /** Every episode airing on one UTC day. */
    public async airingOn(day: number): Promise<Airing[]> {
        const from = day * DAY_SECONDS;
        const airings: Airing[] = [];

        for (let page = 1; page <= MAX_AIRING_PAGES; page++) {
            const data = await this.request<{
                Page: { pageInfo: { hasNextPage: boolean }; airingSchedules: Airing[] };
            }>(
                queries.AIRING,
                // both bounds are exclusive
                { page, from: from - 1, to: from + DAY_SECONDS },
                { ttl: HOUR }
            );
            airings.push(...(data?.Page.airingSchedules ?? []));
            if (!data?.Page.pageInfo.hasNextPage) break;
        }

        return airings.filter(({ media }) => !media.isAdult);
    }

    public async suggestMedia(value: string, type: MediaType, allowAdult: boolean): Promise<Suggestion[]> {
        return this.suggest<{ Page: { media: MediaSummary[] } }>(
            queries.MEDIA_SUGGEST,
            value,
            { popular: 'POPULARITY_DESC', type, isAdult: allowAdult ? undefined : false },
            ({ Page }) =>
                Page.media.map((media) => {
                    const suffix = ` (${describe(media)})`;
                    const title = truncate(displayTitle(media.title), CHOICE_LENGTH - suffix.length - 1);
                    return { id: media.id, label: title + suffix };
                })
        );
    }

    public async suggestCharacters(value: string, allowAdult: boolean): Promise<Suggestion[]> {
        return this.suggest<{ Page: { characters: SuggestedCharacter[] } }>(
            queries.CHARACTER_SUGGEST,
            value,
            { popular: 'FAVOURITES_DESC' },
            ({ Page }) =>
                Page.characters
                    .filter(({ media }) => allowAdult || !onlyAdult(media.nodes))
                    .map(({ id, name, media }) => {
                        const from = media.nodes.find((node) => allowAdult || !node.isAdult);
                        const label = from ? `${name.full} (${displayTitle(from.title)})` : name.full;
                        return { id, label: truncate(label, CHOICE_LENGTH - 1) };
                    })
        );
    }

    public async suggestStudios(value: string, allowAdult: boolean): Promise<Suggestion[]> {
        return this.suggest<{ Page: { studios: SuggestedStudio[] } }>(
            queries.STUDIO_SUGGEST,
            value,
            { popular: 'FAVOURITES_DESC' },
            ({ Page }) =>
                Page.studios
                    .filter(({ media }) => allowAdult || !onlyAdult(media.nodes))
                    .map(({ id, name }) => ({ id, label: truncate(name, CHOICE_LENGTH - 1) }))
        );
    }

    /**
     * AniList only matches whole words, so a half-typed one falls back to the popular entries that
     * contain it. A failed lookup shows an empty list because the command works without suggestions.
     */
    private async suggest<Data>(
        query: string,
        value: string,
        { popular, ...variables }: Variables & { popular: string },
        toSuggestions: (data: Data) => Suggestion[]
    ): Promise<Suggestion[]> {
        const search = value.trim().toLowerCase();
        const load = async (extra: Variables): Promise<Suggestion[]> => {
            try {
                const options = { ttl: LONG, timeout: SUGGEST_TIMEOUT };
                const data = await this.request<Data>(query, { ...variables, ...extra }, options);
                return data ? toSuggestions(data) : [];
            } catch (error: unknown) {
                this.logger.warn('AniList suggestions failed', error);
                return [];
            }
        };

        // the popular pages nearly always come from the cache, so loading them early costs nothing
        const [found, ...popularPages] = await Promise.all([
            search.length > 1 ? load({ search, sort: 'SEARCH_MATCH', page: 1 }) : [],
            load({ sort: popular, page: 1 }),
            load({ sort: popular, page: 2 })
        ]);
        const matches =
            found.length > 0 ? found : popularPages.flat().filter(({ label }) => label.toLowerCase().includes(search));
        return matches.slice(0, MAX_CHOICES);
    }

    /** Resolves to `null` when AniList has no such entry. */
    private async request<Data>(
        query: string,
        variables: Variables,
        { ttl, timeout = COMMAND_TIMEOUT }: RequestOptions
    ): Promise<Data | null> {
        const body = JSON.stringify({ query, variables });
        const cache = this.kv.collection<string>('responses');
        const key = await digest(body);

        const cached = await cache.get(key);
        if (cached !== undefined) return JSON.parse(cached) as Data;

        if (Date.now() < this.blockedUntil) throw new AniListBusy(this.blockedUntil);

        const response = await this.post(body, timeout);
        if (response.status === NOT_FOUND) return null;
        if (response.status === RATE_LIMITED) {
            const seconds = Number(response.headers.get('retry-after')) || DEFAULT_RETRY_SECONDS;
            this.blockedUntil = Date.now() + seconds * 1000;
            throw new AniListBusy(this.blockedUntil);
        }
        if (!response.ok) throw new AniListDown(new Error(`AniList answered ${response.status}`));

        const { data, errors } = await response.json<{ data: Data | null; errors?: { message: string }[] }>();
        if (!data || errors?.length) {
            throw new AniListDown(
                new Error(errors?.map(({ message }) => message).join(', ') ?? 'AniList sent no data')
            );
        }

        await cache.set(key, JSON.stringify(data), ttl);
        return data;
    }

    private async post(body: string, timeout: number): Promise<Response> {
        try {
            return await fetch(ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body,
                signal: AbortSignal.timeout(timeout)
            });
        } catch (error: unknown) {
            throw new AniListDown(error);
        }
    }
}

async function digest(text: string): Promise<string> {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Buffer.from(hash).toString('base64url');
}
