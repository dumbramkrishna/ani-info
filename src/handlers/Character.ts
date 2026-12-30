import { Cooldown, Gated, SlashHandler, SlashRoute } from '@seedcord/http';

import { CharacterCard } from '#components/CharacterCard';
import { findCharacter } from '#src/anilist/find';
import { allowsAdult } from '#src/lib/lookup';

@Gated(Cooldown('30s', { limit: 5 }))
@SlashRoute('character')
export class Character extends SlashHandler<'character'> {
    public async execute(): Promise<void> {
        await this.defer();

        const allowAdult = allowsAdult(this.event);
        const character = await findCharacter(this.core.anilist, this.options.getString('name'), allowAdult);
        await this.edit({ components: [new CharacterCard(character, this.user.id, allowAdult).component] });
    }
}
