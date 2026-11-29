import type { Feature, BBox, LineString, Point, FeatureCollection, MultiLineString } from 'geojson';
import type { Waypoint } from './Waypoint';

export type RouteGeometry = LineString | MultiLineString;
export type RouteFeature = Feature<RouteGeometry>;

export interface StageStats {
    distanceKm: number;
    elevationGainM?: number;
    elevationLossM?: number;
    minElevationM?: number;
    maxElevationM?: number;
}

export interface Stage {
    id: string;
    name: string;
    description?: string;
    routeGeoJson: RouteFeature;
    /** Additional POIs along the stage */
    waypoints: Waypoint[];
    bounds: BBox;
    stats: StageStats;
}
