import { CustomId } from '@seedcord/http';

import { SEASONS } from '#src/lib/dates';
import { humanize } from '#src/lib/text';

import { LAST_PAGE, LIST_PER_PAGE, MediaListCard } from './MediaListCard';

import type { AniList } from '#plugins/AniList';
import type { Season } from '#src/lib/dates';
import type { ReplyResponse } from '@seedcord/http';

export const FIRST_YEAR = 1940;
// AniList reads 2040 and later as 1940 and later
export const LAST_YEAR = 2039;

export const SeasonalId = new CustomId('seasonal')
    .snowflake('userId')
    .oneOf('season', [...SEASONS])
    .int('year', FIRST_YEAR, LAST_YEAR)
    .int('page', 0, LAST_PAGE);

interface SeasonalState {
    userId: string;
    season: Season;
    year: number;
    page: number;
}

export async function renderSeasonal(
    anilist: Pick<AniList, 'mediaPage'>,
    { userId, season, year, page }: SeasonalState
): Promise<ReplyResponse> {
    const view = await anilist.mediaPage(
        { sort: 'POPULARITY_DESC', type: 'ANIME', season, seasonYear: year },
        page,
        LIST_PER_PAGE
    );
    const card = new MediaListCard({
        title: `${humanize(season)} ${year} anime`,
        view,
        page,
        userId,
        pageId: (target) => SeasonalId.encode({ userId, season, year, page: target })
    });
    return { components: [card.component] };
}
