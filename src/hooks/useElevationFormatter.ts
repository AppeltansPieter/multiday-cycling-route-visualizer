import { useCallback } from 'react';
import { useSettings } from '../contexts/SettingsContext'; // the context we created earlier
import { ElevationUnit } from '../types/MeasurmentUnits';
import { formatElevation as formatElevationFct, FormatMeasurementOptions } from '../utils/formatMeasurement';
import { } from '../utils/formatMeasurement';

export function useElevationFormatter() {
    const { unitSystem } = useSettings();

    const formatDistance = useCallback(
        (meters?: number, options: FormatMeasurementOptions<ElevationUnit> = {}) => {
            const resolvedOptions: FormatMeasurementOptions<ElevationUnit> = {
                ...options,
                unitSystem: options.unitSystem ?? unitSystem,
            };
            return formatElevationFct(meters, resolvedOptions);
        },
        [unitSystem],
    );

    return formatDistance;
}
