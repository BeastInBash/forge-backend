import { describe, expect, test } from 'bun:test';
import { foodLookupKey, normalizeEntryText } from './foodKey';

describe('normalizeEntryText', () => {
    test('ignores case, extra spaces and the space before a unit', () => {
        expect(normalizeEntryText('  250 G   Cooked ')).toBe('250g cooked');
        expect(normalizeEntryText('250g cooked')).toBe('250g cooked');
    });

    test('keeps different amounts apart', () => {
        expect(normalizeEntryText('2 eggs')).not.toBe(normalizeEntryText('4 eggs'));
    });

    test('keeps decimals and words intact', () => {
        expect(normalizeEntryText('1.5 Cups rice')).toBe('1.5cups rice');
        expect(normalizeEntryText('Chicken Breast')).toBe('chicken breast');
    });
});

describe('foodLookupKey', () => {
    test('ignores case and extra spaces', () => {
        expect(foodLookupKey('  Chicken   Breast ', 'cooked')).toBe('chicken breast|cooked');
    });

    test('keeps raw and cooked apart', () => {
        expect(foodLookupKey('Rice', 'raw')).not.toBe(foodLookupKey('Rice', 'cooked'));
    });

    test('uses an empty state when there is none', () => {
        expect(foodLookupKey('Banana', null)).toBe('banana|');
    });
});
