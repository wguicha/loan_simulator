import { describe, expect, it } from 'vitest';
import { formatDuration } from './format';

const es = { years: 'años', yearOne: 'año', months: 'meses', monthOne: 'mes' };

describe('formatDuration', () => {
    it.each([
        [61, '5 años 1 mes'],
        [13, '1 año 1 mes'],
        [179, '14 años 11 meses'],
        [240, '20 años'],
        [1, '1 mes'],
    ])('%i meses → %s', (m, expected) => {
        expect(formatDuration(m, es)).toBe(expected);
    });
});
