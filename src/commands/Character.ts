import { BuilderComponent, RegisterCommand } from '@seedcord/http';
import { InteractionContextType } from 'discord-api-types/v10';

@RegisterCommand()
export class Character extends BuilderComponent<'command'> {
    constructor() {
        super('command');

        this.instance
            .setName('character')
            .setDescription('Look up an anime or manga character')
            .setContexts(InteractionContextType.Guild, InteractionContextType.BotDM)
            .addStringOption((option) =>
                option
                    .setName('name')
                    .setDescription('The character to look up')
                    .setMaxLength(100)
                    .setRequired(true)
                    .setAutocomplete(true)
            );
    }
}
