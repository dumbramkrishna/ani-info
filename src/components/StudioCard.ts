import { BuilderComponent } from '@seedcord/http';

import { describe, displayTitle, score } from '#src/anilist/media';
import { link } from '#src/lib/text';

import { MediaMenu } from './MediaMenu';

import type { Studio } from '#src/anilist/types';

const WORKS = 10;

export class StudioCard extends BuilderComponent<'container'> {
    constructor(studio: Studio, userId: string, allowAdult: boolean) {
        super('container');

        const kind = studio.isAnimationStudio ? 'Animation studio' : 'Producer or licensor';
        this.instance.addTextDisplayComponents((text) =>
            text.setContent(
                `## ${link(studio.name, studio.siteUrl)}\n${kind} | ❤️ ${studio.favourites.toLocaleString('en')} favourites`
            )
        );

        const works = studio.media.nodes.filter((node) => allowAdult || !node.isAdult);
        if (works.length === 0) return;

        const lines = works.slice(0, WORKS).map((media, index) => {
            const facts = [describe(media), media.averageScore && score(media.averageScore)].filter(Boolean);
            return `${index + 1}. ${link(displayTitle(media.title), media.siteUrl)}\n-# ${facts.join(' · ')}`;
        });
        this.instance
            .addSeparatorComponents((separator) => separator)
            .addTextDisplayComponents((text) => text.setContent(`**Most popular**\n${lines.join('\n')}`))
            .addActionRowComponents(
                new MediaMenu({
                    userId,
                    mode: 'open',
                    placeholder: 'Open one of these…',
                    options: works.map((media) => ({ media }))
                }).component
            );
    }
}
