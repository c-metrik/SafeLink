import { createContext, useContext } from 'react';
import { useDeviceReadiness } from '../hooks/useDeviceReadiness';

const DeviceReadinessContext = createContext(null);

export function DeviceReadinessProvider({
    children,
    isMonitoringEnabled,
}) {
    const readiness = useDeviceReadiness(isMonitoringEnabled);

    return (
        <DeviceReadinessContext.Provider value={readiness}>
            {children}
        </DeviceReadinessContext.Provider>
    );
}

export function useReadiness() {
    const context = useContext(DeviceReadinessContext);

    if (!context) {
        throw new Error(
            'useReadiness must be used within DeviceReadinessProvider'
        );
    }

    return context;
}
