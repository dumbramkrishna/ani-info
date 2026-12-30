import { BuilderComponent } from '@seedcord/http';

import { displayTitle } from '#src/anilist/media';
import { cleanDescription, escapeMarkdown, link, quote, truncate } from '#src/lib/text';

import { MediaMenu } from './MediaMenu';

import type { Character } from '#src/anilist/types';

const DESCRIPTION_LENGTH = 900;
const APPEARANCES = 5;
const ALIASES = 5;
const MONTHS = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December'
];

export class CharacterCard extends BuilderComponent<'container'> {
    constructor(character: Character, userId: string, allowAdult: boolean) {
        super('container');

        this.instance.addSectionComponents((section) =>
            section
                .addTextDisplayComponents((text) => text.setContent(header(character)))
                .setThumbnailAccessory((thumbnail) => thumbnail.setURL(character.image.large))
        );

        const description = truncate(cleanDescription(character.description), DESCRIPTION_LENGTH);
        if (description) {
            this.instance
                .addSeparatorComponents((separator) => separator)
                .addTextDisplayComponents((text) => text.setContent(quote(description)));
        }

        const media = character.media.nodes.filter((node) => allowAdult || !node.isAdult);
        if (media.length === 0) return;

        const appearances = media
            .slice(0, APPEARANCES)
            .map((node) => `- ${link(displayTitle(node.title), node.siteUrl)} (${node.type.toLowerCase()})`);
        this.instance
            .addSeparatorComponents((separator) => separator)
            .addTextDisplayComponents((text) => text.setContent(`**Appears in**\n${appearances.join('\n')}`))
            .addActionRowComponents(
                new MediaMenu({
                    userId,
                    mode: 'open',
                    placeholder: 'Open one of these…',
                    options: media.map((node) => ({ media: node }))
                }).component
            );
    }
}

function header({ name, siteUrl, age, gender, dateOfBirth, favourites }: Character): string {
    const lines = [`## ${link(name.full, siteUrl)}`];
    if (name.native) lines.push(`-# ${escapeMarkdown(name.native)}`);
    if (name.alternative.length > 0) {
        lines.push(`**Also known as:** ${escapeMarkdown(name.alternative.slice(0, ALIASES).join(', '))}`);
    }

    const month = dateOfBirth.month ? MONTHS[dateOfBirth.month - 1] : null;
    const facts = [
        age && `**Age:** ${escapeMarkdown(age)}`,
        gender && `**Gender:** ${escapeMarkdown(gender)}`,
        month && `**Birthday:** ${[month, dateOfBirth.day].filter(Boolean).join(' ')}`
    ].filter(Boolean);
    if (facts.length > 0) lines.push(facts.join(' | '));

    lines.push(`❤️ ${favourites.toLocaleString('en')} favourites`);
    return lines.join('\n');
}
