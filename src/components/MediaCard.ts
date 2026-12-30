import { BuilderComponent } from '@seedcord/http';

import { displayTitle, formatName, score } from '#src/anilist/media';
import { formatFuzzyDate } from '#src/lib/dates';
import { cleanDescription, escapeMarkdown, humanize, link, quote, truncate } from '#src/lib/text';

import { MediaMenu } from './MediaMenu';

import type { Media, MediaSummary } from '#src/anilist/types';
import type { MediaOption } from './MediaMenu';

const DESCRIPTION_LENGTH = 600;

const STATUS: Record<string, string> = {
    RELEASING: 'Releasing',
    FINISHED: 'Finished',
    NOT_YET_RELEASED: 'Not yet released',
    CANCELLED: 'Cancelled',
    HIATUS: 'On hiatus'
};

interface MediaCardOptions {
    media: Media;
    userId: string;
    allowAdult: boolean;
    /** Other results of the same search. Related entries take their place when there are none. */
    matches?: MediaSummary[];
}

export class MediaCard extends BuilderComponent<'container'> {
    constructor({ media, userId, allowAdult, matches = [] }: MediaCardOptions) {
        super('container');

        const { color, extraLarge } = media.coverImage;
        if (color) this.instance.setAccentColor(Number.parseInt(color.slice(1), 16));

        const banner = media.bannerImage;
        if (banner)
            this.instance.addMediaGalleryComponents((gallery) => gallery.addItems((item) => item.setURL(banner)));

        this.instance
            .addSectionComponents((section) =>
                section
                    .addTextDisplayComponents((text) => text.setContent(header(media)))
                    .setThumbnailAccessory((thumbnail) => thumbnail.setURL(extraLarge))
            )
            .addSeparatorComponents((separator) => separator)
            .addTextDisplayComponents((text) => text.setContent(details(media)));

        const description = truncate(cleanDescription(media.description), DESCRIPTION_LENGTH);
        if (description) this.instance.addTextDisplayComponents((text) => text.setContent(quote(description)));

        this.instance
            .addSeparatorComponents((separator) => separator)
            .addTextDisplayComponents((text) => text.setContent(links(media)));

        const options = menuOptions(media, matches, allowAdult);
        if (options.length === 0) return;

        const placeholder = matches.length > 1 ? 'Pick a different entry…' : 'Open a related entry…';
        this.instance.addActionRowComponents(
            new MediaMenu({ userId, mode: 'replace', placeholder, options }).component
        );
    }
}

function header(media: Media): string {
    const title = displayTitle(media.title);
    const others = [media.title.romaji, media.title.native].filter((name) => name && name !== title);
    const lines = [`## ${link(title, media.siteUrl)}`];

    if (others.length > 0) lines.push(`-# ${escapeMarkdown(others.join(' · '))}`);
    if (media.averageScore) lines.push(score(media.averageScore));
    lines.push(
        [`**${STATUS[media.status ?? ''] ?? 'Unknown status'}**`, formatName(media.format), length(media)]
            .filter(Boolean)
            .join(' | ')
    );
    return lines.join('\n');
}

function length({ type, status, episodes, chapters, volumes, nextAiringEpisode }: Media): string | null {
    if (type === 'MANGA') {
        return [chapters && `${chapters} chapters`, volumes && `${volumes} volumes`].filter(Boolean).join(', ') || null;
    }
    if (status === 'RELEASING' && nextAiringEpisode) {
        return `${nextAiringEpisode.episode - 1}/${episodes ?? '?'} episodes`;
    }
    return episodes ? `${episodes} ${episodes === 1 ? 'episode' : 'episodes'}` : null;
}

function details(media: Media): string {
    const { nextAiringEpisode: next, season, seasonYear, duration, source, genres, studios, staff } = media;
    const started = formatFuzzyDate(media.startDate);
    const ended = formatFuzzyDate(media.endDate);

    const fields: [string, string | null | undefined][] = [
        ['Next episode', next && `${next.episode}, <t:${next.airingAt}:R>`],
        ['Started', started],
        ['Ended', ended !== started ? ended : null],
        ['Season', season && seasonYear ? `${humanize(season)} ${seasonYear}` : null],
        ['Runtime', duration ? `${duration} minutes` : null],
        ['Source', source && humanize(source)],
        ['Genres', genres.join(', ')],
        ['Studio', studios.nodes.map(({ name, siteUrl }) => link(name, siteUrl)).join(', ')],
        [
            'By',
            media.type === 'MANGA'
                ? staff.edges
                      .filter(({ role }) => /story|art|original creator/i.test(role))
                      .map(({ role, node }) => `${link(node.name.full, node.siteUrl)} (${escapeMarkdown(role)})`)
                      .join(', ')
                : null
        ]
    ];

    const lines = fields.filter(([, value]) => value).map(([name, value]) => `**${name}:** ${value}`);
    return lines.join('\n') || 'AniList has no details for this entry yet.';
}

function links({ type, idMal, siteUrl, trailer }: Media): string {
    const all = [link('AniList', siteUrl)];
    if (idMal) all.push(link('MyAnimeList', `https://myanimelist.net/${type.toLowerCase()}/${idMal}`));
    if (trailer?.site === 'youtube') all.push(link('Trailer', `https://youtu.be/${trailer.id}`));
    return all.join(' · ');
}

function menuOptions(media: Media, matches: MediaSummary[], allowAdult: boolean): MediaOption[] {
    // the entry on screen stays in the list, so the way back to it is always there
    if (matches.length > 1) return matches.map((match) => ({ media: match }));

    return media.relations.edges
        .filter(({ node }) => allowAdult || !node.isAdult)
        .map(({ node, relationType }) => ({ media: node, note: humanize(relationType) }));
}
