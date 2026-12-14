// useDistanceFormatter.ts
import { useCallback } from 'react';
import { useSettings } from '../contexts/SettingsContext'; // the context we created earlier

type DistanceUnit = 'm' | 'km' | 'ft' | 'mi';

interface FormatOptions {
    /** Force a specific unit (overrides global setting) */
    unit?: DistanceUnit;
    /** Number of significant digits (default: 3) */
    significantDigits?: number;
    /** Whether to include the unit suffix (default: true) */
    showUnit?: boolean;
}

export function useDistanceFormatter() {
    const { distanceUnit } = useSettings();

    const formatDistance = useCallback(
        (meters?: number, options: FormatOptions = {}) => {
            const {
                unit,
                significantDigits = 3,
                showUnit = true,
            } = options;

            // Decide which unit to use
            let value: number;
            let suffix: string;
            let formatted: string;

            if (!meters) {
                formatted = '-';
                suffix = unit ? unit : distanceUnit === 'imperial' ? 'mi' : 'km';
            } else {
                if (unit) {
                // Forced unit
                    switch (unit) {
                        case 'm':
                            value = meters;
                            suffix = 'm';
                            break;
                        case 'km':
                            value = meters / 1000;
                            suffix = 'km';
                            break;
                        case 'ft':
                            value = meters * 3.28084;
                            suffix = 'ft';
                            break;
                        case 'mi':
                            value = meters / 1609.344;
                            suffix = 'mi';
                            break;
                    }
                } else if (distanceUnit === 'imperial') {
                // Auto imperial
                    if (meters >= 1609.344) {
                        value = meters / 1609.344;
                        suffix = 'mi';
                    } else {
                        value = meters * 3.28084;
                        suffix = 'ft';
                    }
                } else {
                // Auto metric
                    if (meters >= 1000) {
                        value = meters / 1000;
                        suffix = 'km';
                    } else {
                        value = meters;
                        suffix = 'm';
                    }
                }

                // Format with significant digits
                formatted = String(Number(value.toPrecision(significantDigits)));
            }

            return showUnit ? `${formatted} ${suffix}` : formatted;
        },
        [distanceUnit],
    );

    return formatDistance;
}
