import { normalizeName } from './normalizeName';

/**
 * The `food.lookupKey` for a food in a state: lower-cased name with single spaces, then "|" and
 * the state, e.g. "chicken breast|cooked" or "banana|". Raw and cooked are different foods.
 */
export const foodLookupKey = (name: string, state: string | null): string =>
    `${normalizeName(name).replace(/\s+/g, ' ')}|${state ?? ''}`;

/**
 * A typed food or amount as the `meal_entry_cache` key: lower case, single spaces, and no space
 * between a number and its unit, so "250 G Cooked" and "250g cooked" are the same entry.
 */
export const normalizeEntryText = (value: string): string =>
    normalizeName(value)
        .replace(/\s+/g, ' ')
        .replace(/(\d)\s+(?=[a-z])/g, '$1');
