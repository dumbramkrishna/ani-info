import { BuilderComponent, RegisterCommand } from '@seedcord/http';
import { InteractionContextType } from 'discord-api-types/v10';

@RegisterCommand()
export class Trending extends BuilderComponent<'command'> {
    constructor() {
        super('command');

        this.instance
            .setName('trending')
            .setDescription('See what is trending right now')
            .setContexts(InteractionContextType.Guild, InteractionContextType.BotDM)
            .addStringOption((option) =>
                option
                    .setName('type')
                    .setDescription('Anime or manga, anime by default')
                    .addChoices({ name: 'Anime', value: 'ANIME' }, { name: 'Manga', value: 'MANGA' })
            );
    }
}
