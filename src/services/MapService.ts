import {
    GeoJSONSource,
    LngLatBounds,
    Map as MapLibreMap,
    MapLayerMouseEvent,
    MapMouseEvent,
    NavigationControl,
} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { RouteFeature } from '../types/Stage';

export interface MapServiceOptions {
    style?: string;
    center?: [number, number];
    zoom?: number;
    onRouteClick?: (stageId: string) => void;
    onMapClick?: (lngLat: [number, number]) => void;
    onWaypointClick?: (waypointId: string) => void;
}

export interface RouteDisplayOptions {
    color?: string;
    width?: number;
    opacity?: number;
    visible?: boolean;
}

export interface WaypointDisplayOptions {
    visible?: boolean;
    color?: string;
    radius?: number;
    showLabels?: boolean;
    labelField?: string;
}

export class MapService {
    private map: MapLibreMap | null = null;
    private isLoaded = false;
    private pendingActions: Array<(map: MapLibreMap) => void> = [];
    private selectedStageId: string | null = null;
    private seletedWaypointId: string | null = null;

    private routes = new Map<string, RouteFeature>(); // Used for zoomToRoute -> store bounding box instead -> improve efficiency?
    private routeDisplayOptions = new Map<string, RouteDisplayOptions>();
    private waypointLayers = new Map<string, GeoJSON.FeatureCollection>();

    private options: MapServiceOptions;

    constructor(options: MapServiceOptions = {}) {
        this.options = options;
    }

    initialize(container: HTMLElement) {
        console.log('Initializing!');
        if (this.map) return; // Already initialized
        console.log('After return!');

        const map = new MapLibreMap({
            container,
            style: this.options.style ?? 'https://tiles.openfreemap.org/styles/liberty',
            center: this.options.center ?? [0.0, 0.0], // starting position [lng, lat]
            zoom: this.options.zoom ?? 8, // starting zoom
        });

        map.addControl(
            new NavigationControl(),
            'top-right',
        );

        map.on('load', () => {
            this.isLoaded = true;
            this.bindGlobalMapEvents(map); // TODO!
            console.log('Map is loaded!');

            for (const action of this.pendingActions) {
                action(map);
            }
            this.pendingActions = [];
        });

        this.map = map;
    }

    private whenReady(fn: (map: MapLibreMap) => void) {
        console.log('When ready is called: ', this.isLoaded);
        if (!this.map) return;

        if (this.isLoaded) {
            fn(this.map);
        } else {
            this.pendingActions.push(fn);
        }
    }

    updateCallbacks(partial: Partial<MapServiceOptions>) {
        this.options = { ...this.options, ...partial };
    }

    destroy() {
        this.pendingActions = [];
        this.routes.clear();
        this.routeDisplayOptions.clear();
        this.waypointLayers.clear();
        this.isLoaded = false;
        this.map?.remove();
        this.map = null;
        this.selectedStageId = null;
        this.seletedWaypointId = null;
    }

    private bindGlobalMapEvents(map: MapLibreMap) {
        map.on('click', (e: MapMouseEvent & object) => {
            if (e.defaultPrevented) return;
            this.options.onMapClick?.([e.lngLat.lng, e.lngLat.lat]);
        });
    }

    // --------------------------------------------------
    // Routes
    // --------------------------------------------------
    // TODO: rename to addRoute?
    displayRoute(stageId: string, route: RouteFeature, options: RouteDisplayOptions) {
        console.log('The displayRoute function called for ', stageId);
        this.routes.set(stageId, route);
        this.routeDisplayOptions.set(stageId, options);
        const sourceId = this.routeSourceId(stageId);

        this.whenReady((map: MapLibreMap) => {
            console.log('Displaying route: ', stageId);
            const existingSource = map.getSource(sourceId) as GeoJSONSource | undefined;
            if (existingSource) {
                existingSource.setData(route);
                console.log('Existing source ', existingSource);
            } else {
                map.addSource(sourceId, {
                    type: 'geojson',
                    data: route,
                });
            }
            this.addRouteLayers(map, stageId);
            this.applyRoutePaint(
                map,
                stageId,
                this.routeDisplayOptions.get(stageId) ?? {},
            );
        });
    }

    removeRoute(stageId: string): void {
        this.routes.delete(stageId);
        const sourceId = this.routeSourceId(stageId);
        const layerId = this.routeLayerId(stageId);
        const layerGlowId = this.routeGlowLayerId(stageId);

        this.whenReady((map) => {
            if (map.getLayer(layerGlowId)) map.removeLayer(layerGlowId);
            if (map.getLayer(layerId)) map.removeLayer(layerId);
            if (map.getSource(sourceId)) map.removeSource(sourceId);
        });

        if (this.selectedStageId === stageId) this.selectedStageId = null;
    }

    changeRouteAppearance(stageId: string, options: RouteDisplayOptions) {
        const currentOptions = this.routeDisplayOptions.get(stageId) ?? {};

        const updatedOptions = {
            ...currentOptions,
            ...options,
        };

        this.routeDisplayOptions.set(stageId, updatedOptions);
        this.whenReady((map: MapLibreMap) => {
            this.applyRoutePaint(map, stageId, options);
        });
    }

    setSelectedRoute(stageId: string | null) {
        console.log('Set selected route: ', stageId);
        const previousStage = this.selectedStageId;
        if (previousStage === stageId) return;

        this.selectedStageId = stageId;
        const previousGlowLayerId = previousStage ? this.routeGlowLayerId(previousStage) : null;
        this.whenReady((map: MapLibreMap) => {
            if (stageId) {
                const layer = map.getLayer(this.routeLayerId(stageId));
                const selectedGlowLayerId = this.routeGlowLayerId(stageId);
                if (layer && selectedGlowLayerId) {
                    const visible = layer.getLayoutProperty('visibility') === 'visible';
                    map.setLayoutProperty(selectedGlowLayerId, 'visibility', visible ? 'visible' : 'none');
                }
            }
            if (previousGlowLayerId && map.getLayer(previousGlowLayerId)) {
                map.setLayoutProperty(previousGlowLayerId, 'visibility', 'none');
            }
        });
    }

    private addRouteLayers(map: MapLibreMap, stageId: string) {
        const layerGlowId = this.routeGlowLayerId(stageId);
        const sourceId = this.routeSourceId(stageId);
        if (!map.getLayer(layerGlowId)) {
            map.addLayer({
                id: layerGlowId,
                type: 'line',
                source: sourceId,
                layout: {
                    'line-join': 'round',
                    'line-cap': 'round',
                },
                paint: {
                    'line-color': '#1d4ed8',
                    'line-width': 15,
                    'line-blur': 8,
                    'line-opacity': 0.45,
                },
            });
        }

        const layerId = this.routeLayerId(stageId);
        if (!map.getLayer(layerId)) {
            map.addLayer({
                id: layerId,
                type: 'line',
                source: sourceId,
                layout: {
                    'line-join': 'round',
                    'line-cap': 'round',
                },
                paint: {
                    'line-color': '#1d4ed8',
                    'line-width': 3.5,
                    'line-opacity': 0.9,
                },
            });
            map.on('click', layerId, () => {
                this.options.onRouteClick?.(stageId);
            });

            map.on('mouseenter', layerId, () => {
                map.getCanvas().style.cursor = 'pointer';
            });

            map.on('mouseleave', layerId, () => {
                map.getCanvas().style.cursor = '';
            });
        }
    }

    private applyRoutePaint(map: MapLibreMap, stageId: string, options: RouteDisplayOptions) {
        const layerId = this.routeLayerId(stageId);
        if (map.getLayer(layerId)) {
            map.setPaintProperty(layerId, 'line-color', options.color ?? '#1d4ed8');
            map.setPaintProperty(layerId, 'line-width', options.width ?? 3.5);
            map.setPaintProperty(layerId, 'line-opacity', options.opacity ?? 0.9);
            map.setLayoutProperty(layerId, 'visibility', (options.visible ?? true) ? 'visible' : 'none');
        }

        const layerGlowId = this.routeGlowLayerId(stageId);
        if (map.getLayer(layerGlowId)) {
            const isSelected = stageId === this.selectedStageId;
            map.setPaintProperty(layerGlowId, 'line-color', options.color ?? '#1d4ed8');
            map.setPaintProperty(layerGlowId, 'line-width', options.width ? 5 * options.width : 15);
            map.setPaintProperty(layerGlowId, 'line-blur', 8);
            map.setLayoutProperty (layerGlowId, 'visibility', (options.visible ?? true) && isSelected ? 'visible' : 'none');
        }
    }

    private routeSourceId(stageId: string) {
        return `route-source-${stageId}`;
    }

    private routeLayerId(stageId: string) {
        return `route-layer-${stageId}`;
    }

    private routeGlowLayerId(stageId: string) {
        return `route-glow-layer-${stageId}`;
    }

    zoomToRoute(stageId: string) {
        // TODO: use turf/precomputed bounding boxes?
        const route = this.routes.get(stageId);
        if (!route) return;

        this.whenReady((map) => {
            const bounds = new LngLatBounds();
            this.extendBoundsWithGeometry(bounds, route.geometry);
            console.log('Bounds: ', bounds);
            if (!bounds.isEmpty()) {
                map.fitBounds(bounds, { padding: 48, duration: 500 });
            }
        });
    }

    private extendBoundsWithGeometry(
        bounds: LngLatBounds,
        geometry: GeoJSON.Geometry | null,
    ): void {
        // TODO: use turf instead? Use cached value from gpx parsing?
        if (!geometry) return;
        switch (geometry.type) {
            case 'Point':
                bounds.extend(geometry.coordinates as [number, number]);
                break;
            case 'MultiPoint':
            case 'LineString':
                for (const coord of geometry.coordinates) {
                    bounds.extend(coord as [number, number]);
                }
                break;
            case 'MultiLineString':
            case 'Polygon':
                for (const ring of geometry.coordinates) {
                    for (const coord of ring) {
                        bounds.extend(coord as [number, number]);
                    }
                }
                break;
            case 'MultiPolygon':
                for (const poly of geometry.coordinates) {
                    for (const ring of poly) {
                        for (const coord of ring) {
                            bounds.extend(coord as [number, number]);
                        }
                    }
                }
                break;
        }
    }

    displayWaypointLayer(waypointId: string, data: GeoJSON.FeatureCollection) {
        console.log('Calling displayWaypointLayer');
        this.waypointLayers.set(waypointId, data);

        const sourceId = this.waypointSourceId(waypointId);
        const layerId = this.waypointLayerId(waypointId);

        this.whenReady((map) => {
            const existingSource = map.getSource(sourceId) as GeoJSONSource | undefined;
            if (existingSource) {
                existingSource.setData(data);
                // this.applyWaypointHighlight();
                return;
            }
            map.addSource(sourceId, {
                type: 'geojson',
                data: data,
            });

            map.addLayer({
                id: layerId,
                type: 'circle',
                source: sourceId,
                paint: {
                    'circle-radius': [
                        'case',
                        ['==', ['get', 'id'], this.seletedWaypointId ?? ''],
                        9,
                        6,
                    ],
                    'circle-color': [
                        'case',
                        ['==', ['get', 'id'], this.seletedWaypointId ?? ''],
                        '#dc2626',
                        '#0f766e',
                    ],
                    'circle-stroke-width': 2,
                    'circle-stroke-color': '#ffffff',
                },
            });
        });
    }

    private waypointSourceId(layerId: string) {
        return `waypoint-source-${layerId}`;
    }

    private waypointLayerId(layerId: string) {
        return `waypoint-layer-${layerId}`;
    }
}
