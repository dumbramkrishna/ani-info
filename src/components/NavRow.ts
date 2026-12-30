import { ButtonBuilder } from '@discordjs/builders';
import { RowComponent } from '@seedcord/http';
import { ButtonStyle } from 'discord-api-types/v10';

export interface NavButton {
    customId: string;
    label: string;
    enabled: boolean;
}

export class NavRow extends RowComponent<'actions'> {
    constructor(...buttons: NavButton[]) {
        super('actions');

        this.instance.addComponents(
            buttons.map(({ customId, label, enabled }) =>
                new ButtonBuilder()
                    .setCustomId(customId)
                    .setLabel(label)
                    .setStyle(ButtonStyle.Secondary)
                    .setDisabled(!enabled)
            )
        );
    }
}
