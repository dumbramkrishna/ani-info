import { Cooldown, Gated, SlashHandler, SlashRoute } from '@seedcord/http';

import { MediaCard } from '#components/MediaCard';
import { findMedia } from '#src/anilist/find';
import { allowsAdult } from '#src/lib/lookup';

@Gated(Cooldown('30s', { limit: 5 }))
@SlashRoute('manga')
export class Manga extends SlashHandler<'manga'> {
    public async execute(): Promise<void> {
        await this.defer();

        const allowAdult = allowsAdult(this.event);
        const found = await findMedia(this.core.anilist, this.options.getString('title'), 'MANGA', allowAdult);
        await this.edit({ components: [new MediaCard({ ...found, userId: this.user.id, allowAdult }).component] });
    }
}
