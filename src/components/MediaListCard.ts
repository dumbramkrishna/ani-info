import { BuilderComponent } from '@seedcord/http';

import { describe, displayTitle, score } from '#src/anilist/media';
import { link } from '#src/lib/text';

import { MediaMenu } from './MediaMenu';
import { NavRow } from './NavRow';

import type { MediaPage } from '#plugins/AniList';
import type { MediaListItem } from '#src/anilist/types';

export const LIST_PER_PAGE = 5;
export const LAST_PAGE = 99;
const GENRES = 3;

interface MediaListOptions {
    title: string;
    view: MediaPage;
    page: number;
    userId: string;
    pageId: (page: number) => string;
}

export class MediaListCard extends BuilderComponent<'container'> {
    constructor({ title, view, page, userId, pageId }: MediaListOptions) {
        super('container');

        this.instance
            .addTextDisplayComponents((text) => text.setContent(`## ${title}`))
            .addSeparatorComponents((separator) => separator);

        if (view.items.length === 0) {
            this.instance.addTextDisplayComponents((text) => text.setContent('Nothing to show here.'));
        } else {
            this.instance
                .addSectionComponents(
                    view.items.map(
                        (media, index) => (section) =>
                            section
                                .addTextDisplayComponents((text) =>
                                    text.setContent(line(media, page * LIST_PER_PAGE + index + 1))
                                )
                                .setThumbnailAccessory((thumbnail) => thumbnail.setURL(media.coverImage.large))
                    )
                )
                .addActionRowComponents(
                    new MediaMenu({
                        userId,
                        mode: 'open',
                        placeholder: 'See details for…',
                        options: view.items.map((media) => ({ media }))
                    }).component
                );
        }

        this.instance
            .addActionRowComponents(
                new NavRow(
                    { customId: pageId(Math.max(0, page - 1)), label: 'Previous', enabled: page > 0 },
                    {
                        customId: pageId(Math.min(LAST_PAGE, page + 1)),
                        label: 'Next',
                        enabled: view.hasNext && page < LAST_PAGE
                    }
                ).component
            )
            .addTextDisplayComponents((text) => text.setContent(`-# Page ${page + 1} · Data from AniList`));
    }
}

function line(media: MediaListItem, rank: number): string {
    const count = media.episodes ? `${media.episodes} ep` : media.chapters && `${media.chapters} ch`;
    const facts = [media.averageScore && score(media.averageScore), describe(media), count].filter(Boolean);
    const genres = media.genres.slice(0, GENRES).join(', ');

    return [
        `**${rank}. ${link(displayTitle(media.title), media.siteUrl)}**`,
        facts.join(' · '),
        genres && `-# ${genres}`
    ]
        .filter(Boolean)
        .join('\n');
}
