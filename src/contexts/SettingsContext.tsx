import { createContext, useContext } from 'react';
import { Settings } from '../types/Settings';

const SettingsContext = createContext<Settings | undefined>(undefined);

export function useSettings() {
    const context = useContext(SettingsContext);

    if (!context) throw new Error('useSettings must be used within SettingsProvider');

    return context;
}

export { SettingsContext };
