import { AutocompleteHandler, AutocompleteRoute } from '@seedcord/http';

import { allowsAdult, suggestionValue } from '#src/lib/lookup';

@AutocompleteRoute('character', 'studio')
export class NameAutocomplete extends AutocompleteHandler<'character' | 'studio'> {
    public async execute(): Promise<void> {
        await this.match({
            name: async (value, respond) => {
                const { anilist } = this.core;
                const allowAdult = allowsAdult(this.event);
                const found =
                    this.route === 'character'
                        ? await anilist.suggestCharacters(value, allowAdult)
                        : await anilist.suggestStudios(value, allowAdult);
                await respond(found.map(({ id, label }) => ({ name: label, value: suggestionValue(id) })));
            }
        });
    }
}
