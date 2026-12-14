import { createContext, useContext } from 'react';

type DistanceUnit = 'metric' | 'imperial';

interface SettingsContextType {
    distanceUnit: DistanceUnit;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function useSettings() {
    const context = useContext(SettingsContext);

    if (!context) throw new Error('useSettings must be used within SettingsProvider');

    return context;
}

export { SettingsContext };
