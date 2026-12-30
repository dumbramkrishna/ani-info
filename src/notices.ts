import { Notice } from '@seedcord/http';

export class NotFound extends Notice {
    constructor(kind: string) {
        super(`I couldn't find that ${kind} on AniList. Check the spelling, or pick a suggestion while you type.`);
    }
}

export class AdultOnly extends Notice {
    constructor() {
        super('That entry is marked as adult, so I only show it in age-restricted channels.');
    }
}

export class NotYourMessage extends Notice {
    constructor() {
        super('Only the person who ran this command can change it. Run the command yourself to browse.');
    }
}

export class AniListBusy extends Notice {
    constructor(retryAt: number) {
        super(`AniList is getting too many requests right now. Try again <t:${Math.ceil(retryAt / 1000)}:R>.`);
    }
}

export class AniListDown extends Notice {
    constructor(cause: unknown) {
        super("AniList isn't responding right now. Try again in a few minutes.", { cause });
        this.report = true;
    }
}
