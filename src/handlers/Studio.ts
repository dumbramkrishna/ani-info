import { Cooldown, Gated, SlashHandler, SlashRoute } from '@seedcord/http';

import { StudioCard } from '#components/StudioCard';
import { findStudio } from '#src/anilist/find';
import { allowsAdult } from '#src/lib/lookup';

@Gated(Cooldown('30s', { limit: 5 }))
@SlashRoute('studio')
export class Studio extends SlashHandler<'studio'> {
    public async execute(): Promise<void> {
        await this.defer();

        const allowAdult = allowsAdult(this.event);
        const studio = await findStudio(this.core.anilist, this.options.getString('name'), allowAdult);
        await this.edit({ components: [new StudioCard(studio, this.user.id, allowAdult).component] });
    }
}
