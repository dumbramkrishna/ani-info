import type { APIInteraction } from 'discord-api-types/v10';

const PICKED = /^id:(\d{1,9})$/;

/** A suggestion's value. The prefix keeps it apart from a title that is a number, like `86`. */
export function suggestionValue(id: number): string {
    return `id:${id}`;
}

export function pickedId(query: string): number | null {
    const id = PICKED.exec(query)?.[1];
    return id ? Number(id) : null;
}

/**
 * Whether adult entries may show in the channel an interaction came from. Threads don't say whether
 * their parent is age-restricted, so adult entries stay hidden there.
 */
export function allowsAdult({ channel }: Pick<APIInteraction, 'channel'>): boolean {
    return channel !== undefined && 'nsfw' in channel && channel.nsfw === true;
}
