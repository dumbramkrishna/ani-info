import { BuilderComponent, RegisterCommand } from '@seedcord/http';
import { InteractionContextType } from 'discord-api-types/v10';

@RegisterCommand()
export class Studio extends BuilderComponent<'command'> {
    constructor() {
        super('command');

        this.instance
            .setName('studio')
            .setDescription('Look up an anime studio')
            .setContexts(InteractionContextType.Guild, InteractionContextType.BotDM)
            .addStringOption((option) =>
                option
                    .setName('name')
                    .setDescription('The studio to look up')
                    .setMaxLength(100)
                    .setRequired(true)
                    .setAutocomplete(true)
            );
    }
}
