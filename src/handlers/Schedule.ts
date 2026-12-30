import { ButtonHandler, ButtonRoute, Cooldown, Gated, SlashHandler, SlashRoute } from '@seedcord/http';

import { renderSchedule, ScheduleId } from '#components/Schedule';
import { epochDay, nextWeekday } from '#src/lib/dates';
import { NotYourMessage } from '#src/notices';

@Gated(Cooldown('30s', { limit: 5 }))
@SlashRoute('schedule')
export class Schedule extends SlashHandler<'schedule'> {
    public async execute(): Promise<void> {
        await this.defer();

        const weekday = this.options.getInteger('day');
        const day = weekday === null ? epochDay() : nextWeekday(weekday);
        await this.edit(await renderSchedule(this.core.anilist, { userId: this.user.id, day, page: 0 }));
    }
}

@ButtonRoute(ScheduleId)
export class ScheduleNav extends ButtonHandler<[typeof ScheduleId]> {
    public async execute(): Promise<void> {
        if (this.user.id !== this.params.userId) throw new NotYourMessage();

        await this.deferUpdate();
        await this.update(await renderSchedule(this.core.anilist, this.params));
    }
}
