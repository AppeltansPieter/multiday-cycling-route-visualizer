import { describe, expect, it } from 'vitest';
import { formatDistance, formatElevation } from '../../src/utils/formatMeasurement';

describe('formatDistance', () => {
    describe('SI (default)', () => {
        it('formats sub-kilometer distances in meters with zero decimals', () => {
            expect(formatDistance(0, { locale: 'en-US' })).toBe('0 m');
            expect(formatDistance(250, { locale: 'en-US' })).toBe('250 m');
            expect(formatDistance(999.4, { locale: 'en-US' })).toBe('999 m');
        });

        it('formats 1 to less than 10 km with 2 decimal places', () => {
            expect(formatDistance(1000, { locale: 'en-US' })).toBe('1.00 km');
            expect(formatDistance(4250, { locale: 'en-US' })).toBe('4.25 km');
            expect(formatDistance(9990, { locale: 'en-US' })).toBe('9.99 km');
        });

        it('formats 10 to less than 100 km with 1 decimal place', () => {
            expect(formatDistance(10_000, { locale: 'en-US' })).toBe('10.0 km');
            expect(formatDistance(42_560, { locale: 'en-US' })).toBe('42.6 km');
            expect(formatDistance(99_940, { locale: 'en-US' })).toBe('99.9 km');
        });

        it('formats 100 km and above with 0 decimal places', () => {
            expect(formatDistance(100_000, { locale: 'en-US' })).toBe('100 km');
            expect(formatDistance(142_800, { locale: 'en-US' })).toBe('143 km');
        });
    });

    describe('imperial system', () => {
        it('formats values below the feet threshold in feet', () => {
            expect(formatDistance(0, { unitSystem: 'imperial', locale: 'en-US' })).toBe('0 ft');
            expect(formatDistance(100, { unitSystem: 'imperial', locale: 'en-US' })).toBe('328 ft');
        });

        it('formats major unit miles using tiered decimals in the displayed unit', () => {
            // ~5.00 mi -> 2 decimals
            expect(formatDistance(8046.72, { unitSystem: 'imperial', locale: 'en-US' })).toBe('5.00 mi');
            // ~74.56 mi (> 100,000 m, but < 100 mi) -> 1 decimal in miles
            expect(formatDistance(120_000, { unitSystem: 'imperial', locale: 'en-US' })).toBe('74.6 mi');
            // ~124.27 mi (>= 100 mi) -> 0 decimals
            expect(formatDistance(200_000, { unitSystem: 'imperial', locale: 'en-US' })).toBe('124 mi');
        });
    });

    describe('forced unit, significantDigits, showUnit, and locale', () => {
        it('overrides unit system when unit is forced', () => {
            expect(formatDistance(5000, { unitSystem: 'SI', unit: 'mi', locale: 'en-US' })).toBe('3.11 mi');
            expect(formatDistance(500, { unitSystem: 'imperial', unit: 'm', locale: 'en-US' })).toBe('500 m');
        });

        it('uses maximumSignificantDigits when provided', () => {
            expect(
                formatDistance(12_345, {
                    unitSystem: 'SI',
                    unit: 'km',
                    significantDigits: 2,
                    locale: 'en-US',
                }),
            ).toBe('12 km');
        });

        it('omits unit suffix when showUnit is false', () => {
            expect(formatDistance(4250, { locale: 'en-US', showUnit: false })).toBe('4.25');
            expect(formatDistance(undefined, { locale: 'en-US', showUnit: false })).toBe('-');
        });

        it('formats separators according to locale', () => {
            expect(formatDistance(142_800, { locale: 'en-US' })).toBe('142,800 km');
            expect(formatDistance(4250, { locale: 'nl-BE' })).toBe('4,25 km');
        });
    });

    describe('missing and non-finite inputs', () => {
        it('returns dash placeholder for undefined, NaN, or Infinity', () => {
            expect(formatDistance(undefined, { locale: 'en-US' })).toBe('- km');
            expect(formatDistance(Number.NaN, { locale: 'en-US' })).toBe('- km');
            expect(formatDistance(Number.POSITIVE_INFINITY, { locale: 'en-US' })).toBe('- km');
        });
    });
});

describe('formatElevation', () => {
    it('formats elevation gain in meters or feet without scaling to km or mi', () => {
        expect(formatElevation(0, { locale: 'en-US' })).toBe('0 m');
        expect(formatElevation(1850, { locale: 'en-US' })).toBe('1,850 m');
        expect(formatElevation(1850, { unitSystem: 'imperial', locale: 'en-US' })).toBe('6,070 ft');
    });

    it('supports forced units, showUnit, significantDigits, and locale', () => {
        expect(formatElevation(1000, { unit: 'ft', locale: 'en-US' })).toBe('3,281 ft');
        expect(formatElevation(1850, { locale: 'nl-BE', showUnit: false })).toBe('1.850');
        expect(
            formatElevation(1850, {
                locale: 'en-US',
                significantDigits: 2,
            }),
        ).toBe('1,900 m');
    });

    it('handles missing and non-finite values with elevation fallback units', () => {
        expect(formatElevation(undefined, { locale: 'en-US' })).toBe('- m');
        expect(formatElevation(undefined, { unitSystem: 'imperial', locale: 'en-US' })).toBe('- ft');
        expect(formatElevation(Number.NaN, { locale: 'en-US', showUnit: false })).toBe('-');
    });
});
