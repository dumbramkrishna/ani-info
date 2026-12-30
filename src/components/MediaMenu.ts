import { StringSelectMenuBuilder } from '@discordjs/builders';
import { CustomId, RowComponent } from '@seedcord/http';

import { describe, displayTitle } from '#src/anilist/media';
import { truncate } from '#src/lib/text';

import type { MediaSummary } from '#src/anilist/types';

const MAX_OPTIONS = 25;
const MAX_TEXT = 99;

/** `replace` swaps the card in place, `open` sends the card to whoever picked. */
export const MediaMenuId = new CustomId('media').snowflake('userId').oneOf('mode', ['replace', 'open']);

export interface MediaOption {
    media: MediaSummary;
    note?: string;
}

interface MediaMenuOptions {
    userId: string;
    mode: 'replace' | 'open';
    placeholder: string;
    options: MediaOption[];
}

export class MediaMenu extends RowComponent<'menu_string'> {
    constructor({ userId, mode, placeholder, options }: MediaMenuOptions) {
        super('menu_string');

        // Discord rejects a menu that has the same value twice
        const unique = [...new Map(options.map((option) => [option.media.id, option])).values()];

        this.instance.addComponents(
            new StringSelectMenuBuilder()
                .setCustomId(MediaMenuId.encode({ userId, mode }))
                .setPlaceholder(placeholder)
                .addOptions(
                    unique.slice(0, MAX_OPTIONS).map(({ media, note }) => ({
                        label: truncate(displayTitle(media.title), MAX_TEXT),
                        description: truncate([note, describe(media)].filter(Boolean).join(' · '), MAX_TEXT),
                        value: `${media.id}`
                    }))
                )
        );
    }
}
