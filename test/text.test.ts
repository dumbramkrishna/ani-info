import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatFuzzyDate, currentSeason, nextWeekday } from '../src/lib/dates.ts';
import { allowsAdult, pickedId, suggestionValue } from '../src/lib/lookup.ts';
import { cleanDescription, escapeMarkdown, truncate } from '../src/lib/text.ts';

test('cleanDescription turns AniList HTML into Discord markdown', () => {
    assert.equal(cleanDescription('One.<br><br>\n<b>Bold</b> &amp; <i>it&#039;s</i>'), "One.\n\n**Bold** & *it's*");
    assert.equal(cleanDescription('<i>Notes:<br>- one</i>'), 'Notes:\n- one');
    assert.equal(cleanDescription(null), '');
});

test('cleanDescription hides spoilers, even across lines', () => {
    assert.equal(cleanDescription('~!He\nis!~ __Age:__ 5'), '||He is|| **Age:** 5');
});

test('truncate closes a spoiler that it cuts', () => {
    const cut = truncate(`Start ||${'secret '.repeat(20)}||`, 60);
    assert.equal(cut.split('||').length % 2, 1);
    assert.ok(cut.endsWith('…||'));
});

test('truncate drops half a link and keeps a whole one', () => {
    assert.equal(truncate('Meets [Buggy the Clown](https://anilist.co/character/725)', 40), 'Meets…');
    assert.equal(truncate('See [A](https://a.co) and then more words', 28), 'See [A](https://a.co) and…');
});

test('escapeMarkdown keeps title symbols literal', () => {
    assert.equal(escapeMarkdown('[Oshi no Ko]'), String.raw`\[Oshi no Ko\]`);
});

test('a typed number is a title, not an id', () => {
    assert.equal(pickedId('86'), null);
    assert.equal(pickedId(suggestionValue(86)), 86);
});

test('adult entries need an age-restricted channel', () => {
    const channel = (extra: object) => ({ channel: { id: '1', type: 0, ...extra } }) as Parameters<typeof allowsAdult>[0];
    assert.equal(allowsAdult(channel({ nsfw: true })), true);
    assert.equal(allowsAdult(channel({ nsfw: false })), false);
    assert.equal(allowsAdult(channel({})), false);
    assert.equal(allowsAdult({}), false);
});

test('dates', () => {
    assert.deepEqual(currentSeason(new Date('2026-12-30T00:00:00Z')), { season: 'FALL', year: 2026 });
    // day 0 was a Thursday
    assert.equal(nextWeekday(4, 0), 0);
    assert.equal(nextWeekday(3, 0), 6);
    assert.equal(formatFuzzyDate({ year: 1999, month: null, day: null }), '1999');
    assert.equal(formatFuzzyDate({ year: null, month: 1, day: 1 }), null);
});
