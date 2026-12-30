import { pickedId } from '#src/lib/lookup';
import { AdultOnly, NotFound } from '#src/notices';

import { onlyAdult } from './media';

import type { AniList } from '#plugins/AniList';
import type { Character, Media, MediaSummary, MediaType, Studio } from './types';

export interface FoundMedia {
    media: Media;
    matches: MediaSummary[];
}

/** Every lookup by id goes through here, so an adult entry can't slip past the channel check. */
export async function findMediaById(
    anilist: Pick<AniList, 'mediaById'>,
    id: number,
    allowAdult: boolean
): Promise<Media> {
    const media = await anilist.mediaById(id);
    if (!media) throw new NotFound('entry');
    if (media.isAdult && !allowAdult) throw new AdultOnly();
    return media;
}

export async function findMedia(
    anilist: Pick<AniList, 'mediaById' | 'searchMedia'>,
    query: string,
    type: MediaType,
    allowAdult: boolean
): Promise<FoundMedia> {
    const id = pickedId(query);
    if (id !== null) return { media: await findMediaById(anilist, id, allowAdult), matches: [] };

    const found = await anilist.searchMedia(query, type, allowAdult);
    if (!found) throw new NotFound(type.toLowerCase());
    return found;
}

export async function findCharacter(
    anilist: Pick<AniList, 'characterById' | 'searchCharacters'>,
    query: string,
    allowAdult: boolean
): Promise<Character> {
    const id = pickedId(query);
    const results = id === null ? await anilist.searchCharacters(query) : [await anilist.characterById(id)];
    return firstAllowed(results, 'character', allowAdult);
}

export async function findStudio(
    anilist: Pick<AniList, 'studioById' | 'searchStudios'>,
    query: string,
    allowAdult: boolean
): Promise<Studio> {
    const id = pickedId(query);
    const results = id === null ? await anilist.searchStudios(query) : [await anilist.studioById(id)];
    return firstAllowed(results, 'studio', allowAdult);
}

function firstAllowed<Result extends Character | Studio>(
    results: (Result | null)[],
    kind: string,
    allowAdult: boolean
): Result {
    const found = results.filter((result) => result !== null);
    const [first] = found;
    if (!first) throw new NotFound(kind);

    const allowed = found.find(({ media }) => allowAdult || !onlyAdult(media.nodes));
    if (!allowed) throw new AdultOnly();
    return allowed;
}
