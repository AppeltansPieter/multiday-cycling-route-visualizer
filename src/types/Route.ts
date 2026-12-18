import type { Feature, BBox, LineString, MultiLineString } from 'geojson';
import type { Waypoint } from './Waypoint';

export type RouteGeometry = LineString | MultiLineString;
export type RouteFeature = Feature<RouteGeometry>;

export interface RouteStats {
    distanceKm: number; // TODO: -> distanceMeters
    elevationGainM?: number;
    elevationLossM?: number;
    minElevationM?: number;
    maxElevationM?: number;
}

export interface Route {
    id: string;
    name: string;
    description?: string;
    routeGeoJson: RouteFeature;
    /** Additional POIs along the stage -> TODO: move out of Route object? */
    waypoints: Waypoint[];
    bounds: BBox;
    stats: RouteStats;
}
