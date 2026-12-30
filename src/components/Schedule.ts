import { BuilderComponent, CustomId, paginate } from '@seedcord/http';

import { displayTitle } from '#src/anilist/media';
import { DAY_SECONDS, epochDay, WEEKDAYS } from '#src/lib/dates';
import { link, truncate } from '#src/lib/text';

import { MediaMenu } from './MediaMenu';
import { NavRow } from './NavRow';

import type { AniList } from '#plugins/AniList';
import type { Airing } from '#src/anilist/types';
import type { PageView, ReplyResponse } from '@seedcord/http';

const PER_PAGE = 10;
const LAST_PAGE = 99;
const LAST_DAY = 65_535;
const SHORT_NAME = 3;
const TITLE_LENGTH = 80;
/** How many days the buttons reach on either side of today. */
const REACH = 7;

export const ScheduleId = new CustomId('schedule')
    .snowflake('userId')
    .int('day', 0, LAST_DAY)
    .int('page', 0, LAST_PAGE);

interface ScheduleState {
    userId: string;
    /** Whole UTC days since 1970. */
    day: number;
    page: number;
}

export class ScheduleCard extends BuilderComponent<'container'> {
    constructor(view: PageView<Airing>, { userId, day }: ScheduleState) {
        super('container');

        const pageId = (targetDay: number, page: number): string =>
            ScheduleId.encode({ userId, day: targetDay, page: Math.min(Math.max(0, page), LAST_PAGE) });
        const today = epochDay();
        const lines = view.items.map(
            ({ airingAt, episode, media }) =>
                `<t:${airingAt}:t> ${link(truncate(displayTitle(media.title), TITLE_LENGTH), media.siteUrl)} · Ep ${episode}`
        );

        this.instance
            .addTextDisplayComponents((text) => text.setContent(`## Airing ${dayName(day)}`))
            .addSeparatorComponents((separator) => separator)
            .addTextDisplayComponents((text) => text.setContent(lines.join('\n') || 'Nothing airs on this day.'));

        if (view.items.length > 0) {
            this.instance.addActionRowComponents(
                new MediaMenu({
                    userId,
                    mode: 'open',
                    placeholder: 'See details for…',
                    options: view.items.map(({ media, episode }) => ({ media, note: `Episode ${episode}` }))
                }).component
            );
        }

        this.instance
            .addActionRowComponents(
                new NavRow(
                    { customId: pageId(day - 1, 0), label: dayLabel(day - 1), enabled: day > today - REACH },
                    { customId: pageId(day, view.page - 1), label: 'Previous', enabled: view.hasPrev },
                    { customId: pageId(day, view.page + 1), label: 'Next', enabled: view.hasNext },
                    { customId: pageId(day + 1, 0), label: dayLabel(day + 1), enabled: day < today + REACH }
                ).component
            )
            .addTextDisplayComponents((text) =>
                text.setContent(
                    `-# Page ${view.page + 1} of ${view.totalPages ?? 1} · Days are in UTC, times are in your timezone`
                )
            );
    }
}

function weekday(day: number): string {
    return WEEKDAYS[new Date(day * DAY_SECONDS * 1000).getUTCDay()] ?? '';
}

function dayLabel(day: number): string {
    return weekday(day).slice(0, SHORT_NAME);
}

function dayName(day: number): string {
    const date = new Date(day * DAY_SECONDS * 1000);
    return date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
}

export async function renderSchedule(anilist: Pick<AniList, 'airingOn'>, state: ScheduleState): Promise<ReplyResponse> {
    const view = paginate(await anilist.airingOn(state.day), state.page, PER_PAGE);
    return { components: [new ScheduleCard(view, state).component] };
}
