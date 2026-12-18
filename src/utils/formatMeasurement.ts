import { DistanceUnit, ElevationUnit, UnitSystem } from '../types/MeasurmentUnits';

const METERS_PER_MILE = 1609.344;
const FEET_PER_METER = 3.28084;
const METERS_PER_KM = 1000;
const IMPERIAL_FEET_CUTOFF = 1000;

export interface FormatMeasurementOptions<Unit> {
    /** Use a specific measurement system (SI/imperial) */
    unitSystem?: UnitSystem;
    /** Force a specific unit (note: overrides unit system) */
    unit?: Unit;
    /** Number of significant digits (default: 3) */
    significantDigits?: number;
    /** BCP 47 locale tag, e.g. 'en-US' or 'nl-BE'. */
    locale?: string;
    /** Whether to include the unit suffix (default: true) */
    showUnit?: boolean;
}

export function formatDistance(meters?: number, options: FormatMeasurementOptions<DistanceUnit> = {}) {
    const {
        unitSystem = 'metric',
        unit,
        significantDigits,
        locale,
        showUnit = true,
    } = options;

    let suffix: string;
    let formattedValue: string;

    if (meters === null || meters === undefined || !Number.isFinite(meters)) {
        formattedValue = '-';
        suffix = unit ? unit : unitSystem === 'imperial' ? 'mi' : 'km';
    } else {
        let value: number;
        if (unit) {
            // Forced unit
            switch (unit) {
                case 'm':
                    value = meters;
                    suffix = 'm';
                    break;
                case 'km':
                    value = meters / METERS_PER_KM;
                    suffix = 'km';
                    break;
                case 'ft':
                    value = meters * FEET_PER_METER;
                    suffix = 'ft';
                    break;
                case 'mi':
                    value = meters / METERS_PER_MILE;
                    suffix = 'mi';
                    break;
            }
        } else if (unitSystem === 'imperial') {
            // Auto imperial
            if (meters * FEET_PER_METER >= IMPERIAL_FEET_CUTOFF) {
                value = meters / METERS_PER_MILE;
                suffix = 'mi';
            } else {
                value = meters * FEET_PER_METER;
                suffix = 'ft';
            }
        } else {
            // Auto metric
            if (meters >= METERS_PER_KM) {
                value = meters / METERS_PER_KM;
                suffix = 'km';
            } else {
                value = meters;
                suffix = 'm';
            }
        }
        if (significantDigits) {
            formattedValue = new Intl.NumberFormat(locale, { maximumSignificantDigits: significantDigits }).format(value);
        } else {
            const decimals = (suffix === 'm' || suffix === 'ft' || value >= 100) ? 0 : meters < 10 ? 2 : 1;
            formattedValue = new Intl.NumberFormat(locale, { minimumFractionDigits: 0, maximumFractionDigits: decimals }).format(value);
        }
    }

    return showUnit ? `${formattedValue} ${suffix}` : formattedValue;
}

export function formatElevation(meters?: number, options: FormatMeasurementOptions<ElevationUnit> = {}) {
    const {
        unitSystem = 'metric',
        unit,
        significantDigits,
        locale,
        showUnit = true,
    } = options;

    let suffix: string;
    let formattedValue: string;
    if (!meters) {
        formattedValue = '-';
        suffix = unit ? unit : unitSystem === 'imperial' ? 'ft' : 'm';
    } else {
        let value: number;
        if (unit) {
            // Forced unit
            switch (unit) {
                case 'm':
                    value = meters;
                    suffix = 'm';
                    break;
                case 'ft':
                    value = meters * FEET_PER_METER;
                    suffix = 'ft';
                    break;
            }
        } else if (unitSystem === 'imperial') {
            value = meters * FEET_PER_METER;
            suffix = 'ft';
        } else {
            value = meters;
            suffix = 'm';
        }
        // Format with significant digits
        if (significantDigits) {
            formattedValue = new Intl.NumberFormat(locale, { maximumSignificantDigits: significantDigits }).format(value);
        } else {
            formattedValue = new Intl.NumberFormat(locale, { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value);
        }
    }

    return showUnit ? `${formattedValue} ${suffix}` : formattedValue;
}
