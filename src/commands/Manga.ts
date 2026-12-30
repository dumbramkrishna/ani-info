import { BuilderComponent, RegisterCommand } from '@seedcord/http';
import { InteractionContextType } from 'discord-api-types/v10';

@RegisterCommand()
export class Manga extends BuilderComponent<'command'> {
    constructor() {
        super('command');

        this.instance
            .setName('manga')
            .setDescription('Look up a manga or light novel')
            .setContexts(InteractionContextType.Guild, InteractionContextType.BotDM)
            .addStringOption((option) =>
                option
                    .setName('title')
                    .setDescription('The title to look up')
                    .setMaxLength(100)
                    .setRequired(true)
                    .setAutocomplete(true)
            );
    }
}
