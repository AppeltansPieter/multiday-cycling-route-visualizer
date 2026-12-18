import { gpx } from '@tmcw/togeojson';
import {
    Feature,
    FeatureCollection,
    LineString,
    MultiLineString,
    Point,
    Geometry,
    Position,
} from 'geojson';
import { RouteFeature, Route, RouteStats } from '../types/Route';
import { Waypoint, WaypointCategory } from '../types/Waypoint';
import { length, bbox, nearestPointOnLine, point } from '@turf/turf';

export interface ParseGpxOptions {
    id?: string;
    fallbackName?: string;
}

export class GpxService {
    public parseGpxToStage(gpxText: string, options: ParseGpxOptions = {}): Route {
        const doc = this.parseXml(gpxText);
        const rawGeoJson = gpx(doc) as FeatureCollection<Geometry | null>;

        // Collect routes/tracks and waypoints from gpx file
        const routeFeatures: RouteFeature[] = [];
        const waypoints: Waypoint[] = [];
        const waypointFeatures: Feature<Point>[] = [];
        let waypointIndex = 0;
        for (const feature of rawGeoJson.features) {
            if (!feature || !feature.geometry) continue;

            if (
                feature.geometry.type === 'LineString'
                || feature.geometry.type === 'MultiLineString'
            ) {
                routeFeatures.push(feature as RouteFeature);
            } else if (feature.geometry.type === 'Point') {
                waypoints.push(this.toWaypoint(feature as Feature<Point>, waypointIndex++));
                waypointFeatures.push(feature as Feature<Point>);
            }
        }

        if (routeFeatures.length === 0) {
            throw new Error('GPX file contains no route!');
        }

        if (routeFeatures.length > 1) {
            throw new Error('GPX file contains more than one route!');
        }

        // Merge collection to MultiLineString???
        const routeGeoJson = routeFeatures[0];

        const stats: RouteStats = this.computeStats(routeGeoJson);

        const metadataName
            = doc.querySelector('metadata > name')?.textContent?.trim()
                || doc.querySelector('trk > name')?.textContent?.trim()
                || doc.querySelector('rte > name')?.textContent?.trim();

        const description
            = doc.querySelector('metadata > desc')?.textContent?.trim()
                || doc.querySelector('trk > desc')?.textContent.trim()
                || undefined;

        const name = metadataName || 'Unnamed Stage';

        const combinedFeatures: FeatureCollection = {
            type: 'FeatureCollection',
            features: [routeGeoJson, ...waypointFeatures],
        };

        // TODO distance of waypoints along route and from route
        for (const wp of waypoints) {
            const { distanceAlongRoute, distanceToRoute } = this.computeDistanceAlongRoute(
                routeGeoJson,
                wp.coordinates,
            );
            wp.distanceAlongRoute = distanceAlongRoute;
            wp.distanceToRoute = distanceToRoute;
        }

        return {
            id: options.id ?? crypto.randomUUID(),
            name,
            description,
            routeGeoJson,
            waypoints,
            bounds: bbox(combinedFeatures),
            stats,
        };
    }

    private parseXml(xmlString: string): Document {
        if (typeof DOMParser === 'undefined') {
            throw new Error('DOMParser is not available in this runtime environment.');
        }

        // Remove Byte order mark (\uFEFF) and make sure double quotes are used in the xml declaration
        const normalizedXml = xmlString
            .replace(/^\uFEFF/, '')
            .replace(/^(\s*<\?xml\b)([^?>]*)(\?>)/i, (_match, prefix, attrs, suffix) => {
                return `${prefix}${attrs.replace(/'/g, '"')}${suffix}`;
            });

        const doc = new DOMParser().parseFromString(normalizedXml, 'application/xml');
        if (doc.querySelector('parseerror')) {
            throw new Error('Malformed GPX: failed to parse!');
        }
        return doc;
    }

    private toWaypoint(feature: Feature<Point>, index: number): Waypoint {
        const props = feature.properties ?? {};

        return {
            id:
                typeof feature.id === 'string' || typeof feature.id === 'number'
                    ? String(feature.id)
                    : 'wpt-${index}',
            name:
                typeof props.name === 'string' && props.name.trim().length > 0
                    ? props.name.trim()
                    : 'Waypoint ${index + 1}',
            description: typeof props.desc === 'string' ? props.desc : undefined,
            category: WaypointCategory.Other, // TODO: extract from gpx file?
            coordinates: feature.geometry.coordinates,
        };
    }

    private computeStats(routeGeoJson: RouteFeature): RouteStats {
        const distanceKm = length(routeGeoJson, { units: 'km' });
        let elevationGainM: number | undefined = undefined;
        let elevationLossM: number | undefined = undefined;
        let minElevationM = Infinity;
        let maxElevationM = -Infinity;

        const updater = (
            segGainM: number | undefined,
            segLossM: number | undefined,
            minSegElevationM: number | undefined,
            maxSegElevationM: number | undefined,
        ) => {
            if (segGainM !== undefined) {
                if (elevationGainM === undefined) {
                    elevationGainM = segGainM;
                } else {
                    elevationGainM += segGainM;
                }
            }

            if (segLossM !== undefined) {
                if (elevationLossM === undefined) {
                    elevationLossM = segLossM;
                } else {
                    elevationLossM += segLossM;
                }
            }

            if (minSegElevationM !== undefined) {
                if (minSegElevationM < minElevationM) minElevationM = minSegElevationM;
            }
            if (maxSegElevationM !== undefined) {
                if (maxSegElevationM > maxElevationM) maxElevationM = maxSegElevationM;
            }
        };

        const geom: LineString | MultiLineString = routeGeoJson.geometry;
        if (geom.type === 'LineString') {
            const result = this.elevationStatisticsSegment(geom.coordinates);
            updater(result.gainM, result.lossM, result.minEle, result.maxEle);
        } else if (geom.type === 'MultiLineString') {
            for (const segment of geom.coordinates) {
                const result = this.elevationStatisticsSegment(segment);
                updater(result.gainM, result.lossM, result.minEle, result.maxEle);
            }
        }
        return {
            distanceKm: distanceKm,
            elevationGainM,
            elevationLossM,
            minElevationM: Number.isFinite(minElevationM) ? minElevationM : undefined,
            maxElevationM: Number.isFinite(maxElevationM) ? maxElevationM : undefined,
        };
    }

    private elevationStatisticsSegment(segment: Position[]): {
        gainM: number | undefined;
        lossM: number | undefined;
        minEle: number | undefined;
        maxEle: number | undefined;
    } {
        let gainM: number | undefined = undefined;
        let lossM: number | undefined = undefined;
        let minEle = Infinity;
        let maxEle = -Infinity;
        let previousEle: number | null = null;
        for (const point of segment) {
            if (point.length === 3) {
                const ele = point[2];
                if (previousEle !== null) {
                    const eleDiff = ele - previousEle;
                    if (eleDiff < 0) {
                        if (lossM === undefined) {
                            lossM = -eleDiff;
                        } else {
                            lossM -= eleDiff;
                        }
                    } else {
                        if (gainM === undefined) {
                            gainM = eleDiff;
                        } else {
                            gainM += eleDiff;
                        }
                    }
                }

                if (ele < minEle) minEle = ele;
                if (ele > maxEle) maxEle = ele;

                previousEle = ele;
            }
        }

        return {
            gainM,
            lossM,
            minEle: Number.isFinite(minEle) ? minEle : undefined,
            maxEle: Number.isFinite(maxEle) ? maxEle : undefined,
        };
    }

    private computeDistanceAlongRoute(
        track: Feature<LineString | MultiLineString>,
        pos: Position,
    ): { distanceAlongRoute: number; distanceToRoute: number } {
        const snapped = nearestPointOnLine(track, point(pos));
        const props = snapped.properties ?? {};

        const distanceAlongRoute
            = typeof props.totalDistance === 'number'
                ? props.totalDistance
                : typeof props.location === 'number'
                    ? props.location
                    : 0;

        const distanceToRoute
            = typeof props.pointDistance === 'number'
                ? props.pointDistance
                : typeof props.dist === 'number'
                    ? props.dist
                    : 0;
        return { distanceAlongRoute, distanceToRoute };
    }

    // Add waypoints to gpx.
}

/*
export async function loadStageFromGpxFile(file: File): Promise <Stage> {
    const text = await file.text();
    return parseGpxToStage(text);
}
*/
