import { TripDocument } from '../types/TripDocument';

export function createEmptyTripPresentation(center: [number, number] = [14.4, 50.1], zoom: number = 3) {
    return {
        selectedStageId: null,
        stages: new Map(),
        mapConfig: {
            zoom: zoom,
            center: center,
        },
    };
}

export function createEmptyTripDocument(name: string): TripDocument {
    const tripId = crypto.randomUUID();

    return {
        trip: {
            id: tripId,
            name: name,
            stages: [],
        },
        manifest: {
            schemaVersion: 1,
            id: tripId,
            name: name,
            // created: new Date().toISOString().slice(0, 10),
            // modified: new Date().toISOString().slice(0, 10),
            stages: [],
        },
        presentation: createEmptyTripPresentation(),
    };
}
