import { BuilderComponent, RegisterCommand } from '@seedcord/http';
import { InteractionContextType } from 'discord-api-types/v10';

import { FIRST_YEAR, LAST_YEAR } from '#components/Seasonal';

@RegisterCommand()
export class Seasonal extends BuilderComponent<'command'> {
    constructor() {
        super('command');

        this.instance
            .setName('seasonal')
            .setDescription('See the most popular anime of a season')
            .setContexts(InteractionContextType.Guild, InteractionContextType.BotDM)
            .addStringOption((option) =>
                option
                    .setName('season')
                    .setDescription('The season, the current one by default')
                    .addChoices(
                        { name: 'Winter', value: 'WINTER' },
                        { name: 'Spring', value: 'SPRING' },
                        { name: 'Summer', value: 'SUMMER' },
                        { name: 'Fall', value: 'FALL' }
                    )
            )
            .addIntegerOption((option) =>
                option
                    .setName('year')
                    .setDescription('The year, this year by default')
                    .setMinValue(FIRST_YEAR)
                    .setMaxValue(LAST_YEAR)
            );
    }
}
