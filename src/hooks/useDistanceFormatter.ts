import { useCallback } from 'react';
import { useSettings } from '../contexts/SettingsContext'; // the context we created earlier
import { DistanceUnit } from '../types/MeasurmentUnits';
import { formatDistance as formatDistanceFct, FormatMeasurementOptions } from '../utils/formatMeasurement';
import { } from '../utils/formatMeasurement';

export function useDistanceFormatter() {
    const { unitSystem } = useSettings();

    const formatDistance = useCallback(
        (meters?: number, options: FormatMeasurementOptions<DistanceUnit> = {}) => {
            const resolvedOptions: FormatMeasurementOptions<DistanceUnit> = {
                ...options,
                unitSystem: options.unitSystem ?? unitSystem,
            };
            return formatDistanceFct(meters, resolvedOptions);
        },
        [unitSystem],
    );

    return formatDistance;
}
