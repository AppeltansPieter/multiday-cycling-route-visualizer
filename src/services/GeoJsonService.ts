interface GeoJsonService {
    loadLayer(path: string): Promise<GeoJSON.FeatureCollection>;

    addWaypoint(path: string, waypoint: Waypoint): Promise<void>;

    updateWaypoint(path: string, waypointId: string, changes: Partial<Waypoint>): Promise<void>;

    deleteWaypoint(path: string, waypointId: string): Promise<void>;

    moveWaypoint(path: string, waypointId: string, coordinates: [number, number]): Promise<void>;
}
