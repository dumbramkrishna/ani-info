import { CustomId } from '@seedcord/http';

import { LAST_PAGE, LIST_PER_PAGE, MediaListCard } from './MediaListCard';

import type { AniList } from '#plugins/AniList';
import type { MediaType } from '#src/anilist/types';
import type { ReplyResponse } from '@seedcord/http';

export const TrendingId = new CustomId('trending')
    .snowflake('userId')
    .oneOf('type', ['ANIME', 'MANGA'])
    .int('page', 0, LAST_PAGE);

interface TrendingState {
    userId: string;
    type: MediaType;
    page: number;
}

export async function renderTrending(
    anilist: Pick<AniList, 'mediaPage'>,
    { userId, type, page }: TrendingState
): Promise<ReplyResponse> {
    const view = await anilist.mediaPage({ sort: 'TRENDING_DESC', type }, page, LIST_PER_PAGE);
    const card = new MediaListCard({
        title: `Trending ${type.toLowerCase()}`,
        view,
        page,
        userId,
        pageId: (target) => TrendingId.encode({ userId, type, page: target })
    });
    return { components: [card.component] };
}
