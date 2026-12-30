import { env } from 'cloudflare:workers';

import { D1Driver, Seedcord } from '@seedcord/http';
import { Converters, Envapter } from 'envapt';

import { AniList } from '#plugins/AniList';

export const seedcord = new Seedcord({
    kv: new D1Driver(env.DB),
    bot: {
        interactions: {
            path: './handlers',
            ephemeral: false
        },
        commands: {
            path: './commands',
            guilds: Envapter.getAs('TESTING_GUILD_IDS', Converters.array(), [])
        },
        allowedMentions: { parse: [] }
    },
    botColor: '#02a9ff',
    notifications: {
        developerUsername: 'dumbramkrishna'
    }
}).attach('anilist', AniList);

export default seedcord;
