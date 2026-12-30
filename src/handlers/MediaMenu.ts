import { StringMenuHandler, StringMenuRoute } from '@seedcord/http';

import { MediaCard } from '#components/MediaCard';
import { MediaMenuId } from '#components/MediaMenu';
import { findMediaById } from '#src/anilist/find';
import { allowsAdult } from '#src/lib/lookup';
import { NotYourMessage } from '#src/notices';

@StringMenuRoute(MediaMenuId)
export class MediaMenu extends StringMenuHandler<[typeof MediaMenuId]> {
    public async execute(): Promise<void> {
        const { userId, mode } = this.params;
        const replace = mode === 'replace';
        if (replace && this.user.id !== userId) throw new NotYourMessage();

        await (replace ? this.deferUpdate() : this.defer({ ephemeral: true }));

        const allowAdult = allowsAdult(this.event);
        const media = await findMediaById(this.core.anilist, Number(this.values[0]), allowAdult);
        const response = { components: [new MediaCard({ media, userId: this.user.id, allowAdult }).component] };
        await (replace ? this.update(response) : this.edit(response));
    }
}
