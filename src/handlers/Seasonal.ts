import { ButtonHandler, ButtonRoute, Cooldown, Gated, SlashHandler, SlashRoute } from '@seedcord/http';

import { renderSeasonal, SeasonalId } from '#components/Seasonal';
import { currentSeason } from '#src/lib/dates';
import { NotYourMessage } from '#src/notices';

@Gated(Cooldown('30s', { limit: 5 }))
@SlashRoute('seasonal')
export class Seasonal extends SlashHandler<'seasonal'> {
    public async execute(): Promise<void> {
        await this.defer();

        const current = currentSeason();
        const season = this.options.getString('season') ?? current.season;
        const year = this.options.getInteger('year') ?? current.year;
        await this.edit(await renderSeasonal(this.core.anilist, { userId: this.user.id, season, year, page: 0 }));
    }
}

@ButtonRoute(SeasonalId)
export class SeasonalNav extends ButtonHandler<[typeof SeasonalId]> {
    public async execute(): Promise<void> {
        if (this.user.id !== this.params.userId) throw new NotYourMessage();

        await this.deferUpdate();
        await this.update(await renderSeasonal(this.core.anilist, this.params));
    }
}
