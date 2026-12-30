import { BuilderComponent, RegisterCommand } from '@seedcord/http';
import { InteractionContextType } from 'discord-api-types/v10';

import { WEEKDAYS } from '#src/lib/dates';

@RegisterCommand()
export class Schedule extends BuilderComponent<'command'> {
    constructor() {
        super('command');

        this.instance
            .setName('schedule')
            .setDescription('See which episodes air on a day')
            .setContexts(InteractionContextType.Guild, InteractionContextType.BotDM)
            .addIntegerOption((option) =>
                option
                    .setName('day')
                    .setDescription('The day of the week, today by default')
                    .addChoices(WEEKDAYS.map((name, value) => ({ name, value })))
            );
    }
}
