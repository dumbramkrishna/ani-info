import { ButtonHandler, ButtonRoute, Cooldown, Gated, SlashHandler, SlashRoute } from '@seedcord/http';

import { renderTrending, TrendingId } from '#components/Trending';
import { NotYourMessage } from '#src/notices';

@Gated(Cooldown('30s', { limit: 5 }))
@SlashRoute('trending')
export class Trending extends SlashHandler<'trending'> {
    public async execute(): Promise<void> {
        await this.defer();

        const type = this.options.getString('type') ?? 'ANIME';
        await this.edit(await renderTrending(this.core.anilist, { userId: this.user.id, type, page: 0 }));
    }
}

@ButtonRoute(TrendingId)
export class TrendingNav extends ButtonHandler<[typeof TrendingId]> {
    public async execute(): Promise<void> {
        if (this.user.id !== this.params.userId) throw new NotYourMessage();

        await this.deferUpdate();
        await this.update(await renderTrending(this.core.anilist, this.params));
    }
}
