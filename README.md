# ani-info

A Discord bot that looks up anime and manga on [AniList](https://anilist.co). It's built with [seedcord](https://seedcord.org) and runs on Cloudflare Workers.

## Commands

| command | what it shows |
| --- | --- |
| `/anime title` | an anime, with its score, next episode, studio, and related entries |
| `/manga title` | a manga or light novel, with its authors and related entries |
| `/character name` | a character, and what they appear in |
| `/studio name` | a studio, and its most popular anime |
| `/trending [type]` | the anime or manga trending right now |
| `/seasonal [season] [year]` | the most popular anime of a season, the current one by default |
| `/schedule [day]` | the episodes airing on a day, today by default |

The four lookup commands suggest matches while you type.

`/anime`, `/manga`, `/character`, and `/studio` only show adult entries in channels marked as age-restricted. They stay hidden in threads and DMs. `/trending`, `/seasonal`, and `/schedule` never show them.

## Run it yourself

You need Node 24.22.1+ (24.x) or 26.12.1+, [pnpm](https://pnpm.io), and an application from the [Discord Developer Portal](https://discord.com/developers/applications).

```sh
pnpm install
cp .env.example .env
```

Put your bot token in `DISCORD_BOT_TOKEN`. Put your test server's id in `TESTING_GUILD_IDS` so new commands show up there right away. Then start the bot:

```sh
pnpm run dev
```

`dev` opens a tunnel with [cloudflared](https://seedcord.org/guide/tooling/tunnel/) and sets your application's **Interactions Endpoint URL** to it, so use a separate application for development.

## Deploy to Cloudflare

Create `.env.production` with a value for each secret in `cloudflare.config.ts`. Leave `TESTING_GUILD_IDS` empty there, so your commands go to every server.

```sh
pnpm exec cf auth login
ENV=production pnpm run commands:deploy
ENV=production pnpm run build
pnpm exec cf deploy --prebuilt --secrets-file .env.production
```

The first deploy also creates the D1 database that holds cached AniList answers and cooldowns. When it's done, paste the worker's URL into **Interactions Endpoint URL** in the Developer Portal.

For later deploys, run `ENV=production pnpm run deploy`. If you changed a command, run `commands:deploy` first.

## Working on it

`pnpm run check` runs the type check, lint, format check, and tests. Run `pnpm run codegen` after you change a command's options.

| path | what it holds |
| --- | --- |
| `src/commands/` | what each command looks like in Discord |
| `src/handlers/` | what runs for a command, button, menu, or suggestion |
| `src/components/` | the cards and buttons the bot sends |
| `src/plugins/AniList.ts` | the AniList client and its cache |
| `src/anilist/` | the queries, their types, and the adult-content checks |

## AniList's limits

AniList allows 90 requests a minute, currently lowered to 30, so the bot caches every answer for one to six hours. Its API is free for non-commercial use. Read its [terms](https://docs.anilist.co/guide/terms-of-use) before you make money from a copy of this bot.

This project isn't affiliated with AniList.

## License

[MIT](LICENSE)
