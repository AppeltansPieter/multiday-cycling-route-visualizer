export interface WaypointLayerManifest {
    id: string;
    name: string;
    file: string;
}

export interface StageManifest {
    id: string;
    name: string;
    routeFile: string;
    // notesFile?: string;
    // waypointLayers?: WaypointLayerManifest[];
}

export interface TripManifest {
    schemaVersion: number;
    id: string;
    name: string;
    description?: string;
    // created: string;
    // modified: string;
    // creator?: string;
    // notes?: string;
    stages: StageManifest[];
}
