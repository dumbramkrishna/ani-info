const ENTITIES: Record<string, string> = {
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    apos: "'",
    nbsp: ' ',
    mdash: '—',
    ndash: '–',
    hellip: '…',
    rsquo: '’',
    lsquo: '‘',
    rdquo: '”',
    ldquo: '“'
};

const HEX = 16;
const DECIMAL = 10;
const LAST_CODE_POINT = 0x10_ff_ff;

function decodeEntity(match: string, name: string): string {
    if (!name.startsWith('#')) return ENTITIES[name.toLowerCase()] ?? match;

    const hex = name[1]?.toLowerCase() === 'x';
    const code = Number.parseInt(name.slice(hex ? 2 : 1), hex ? HEX : DECIMAL);
    return code > 0 && code <= LAST_CODE_POINT ? String.fromCodePoint(code) : match;
}

/** Turns AniList's mix of HTML and its own markdown into Discord markdown. */
export function cleanDescription(raw: string | null): string {
    if (!raw) return '';

    return (
        raw
            .replaceAll(/<br\s*\/?>/gi, '\n')
            // Discord doesn't carry emphasis across lines, so a longer run loses its tags below
            .replaceAll(/<(i|em)>([^\n<]+)<\/\1>/gi, '*$2*')
            .replaceAll(/<(b|strong)>([^\n<]+)<\/\1>/gi, '**$2**')
            .replaceAll(/<[^>]+>/g, '')
            .replaceAll(/&(#x?[\da-f]+|[a-z]+);/gi, decodeEntity)
            .replaceAll(/__(.+?)__/g, '**$1**')
            // a spoiler that spans lines would break once each line is quoted
            .replaceAll(/~!([\s\S]*?)!~/g, (_match, hidden: string) => `||${hidden.replaceAll(/\s+/g, ' ').trim()}||`)
            .replaceAll(/[^\S\n]+\n/g, '\n')
            .replaceAll(/\n{3,}/g, '\n\n')
            .trim()
    );
}

/** Cuts text at a word, and closes any spoiler or bold that the cut left open. */
export function truncate(text: string, max: number): string {
    if (text.length <= max) return text;

    let cut = text.slice(0, max);
    const space = cut.search(/\s\S*$/);
    if (space > max / 2) cut = cut.slice(0, space);
    // half a link shows its raw markdown
    const bracket = cut.lastIndexOf('[');
    if (bracket !== -1 && !cut.slice(bracket).includes(')')) cut = cut.slice(0, bracket);
    cut = cut.replace(/[|*]+$/, '').trimEnd();

    let closing = '';
    if (cut.split('**').length % 2 === 0) closing += '**';
    if (cut.split('||').length % 2 === 0) closing += '||';
    return `${cut}…${closing}`;
}

export function quote(text: string): string {
    return text
        .split('\n')
        .map((line) => `> ${line}`)
        .join('\n');
}

export function escapeMarkdown(text: string): string {
    return text.replaceAll(/[\\*_~`|[\]<>]/g, String.raw`\$&`);
}

export function link(label: string, url: string): string {
    return `[${escapeMarkdown(label)}](${url.replaceAll(')', '%29')})`;
}

/** `NOT_YET_RELEASED` to `Not yet released`. */
export function humanize(value: string): string {
    const words = value.toLowerCase().replaceAll('_', ' ');
    return words.charAt(0).toUpperCase() + words.slice(1);
}
