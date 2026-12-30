import { humanize } from '#src/lib/text';

import type { MediaSummary, Title } from './types';

const FORMATS: Record<string, string> = {
    TV: 'TV',
    TV_SHORT: 'TV short',
    OVA: 'OVA',
    ONA: 'ONA',
    ONE_SHOT: 'One-shot',
    NOVEL: 'Light novel'
};

export function displayTitle(title: Title): string {
    return title.english ?? title.romaji ?? title.native ?? 'Untitled';
}

export function formatName(format: string | null): string | null {
    return format && (FORMATS[format] ?? humanize(format));
}

/** One line that tells apart entries sharing a title, like `TV · 2023`. */
export function describe(media: MediaSummary): string {
    return [formatName(media.format), media.startDate.year].filter(Boolean).join(' · ') || 'Unknown format';
}

export function score(averageScore: number): string {
    return `⭐ ${(averageScore / 10).toFixed(1)}/10`;
}

/** True when everything a character or studio is known for is adult. */
export function onlyAdult(nodes: { isAdult: boolean }[]): boolean {
    return nodes.length > 0 && nodes.every((node) => node.isAdult);
}
