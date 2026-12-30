import { AutocompleteHandler, AutocompleteRoute } from '@seedcord/http';

import { allowsAdult, suggestionValue } from '#src/lib/lookup';

@AutocompleteRoute('anime', 'manga')
export class MediaAutocomplete extends AutocompleteHandler<'anime' | 'manga'> {
    public async execute(): Promise<void> {
        await this.match({
            title: async (value, respond) => {
                const type = this.route === 'anime' ? 'ANIME' : 'MANGA';
                const found = await this.core.anilist.suggestMedia(value, type, allowsAdult(this.event));
                await respond(found.map(({ id, label }) => ({ name: label, value: suggestionValue(id) })));
            }
        });
    }
}
