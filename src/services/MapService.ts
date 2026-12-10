import {
    GeoJSONSource,
    LngLatBounds,
    Map as MapLibreMap,
    MapLayerMouseEvent,
    MapMouseEvent,
} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { RouteFeature } from '../types/Stage';

export interface MapServiceOptions {
    style?: string;
    center?: [number, number];
    zoom?: number;
}

export class MapService {
    private map: MapLibreMap | null = null;
    private isLoaded = false;
    private pendingActions: Array<(map: MapLibreMap) => void> = [];
    private selectedStageId: string | null = null;

    private routes = new Map<string, RouteFeature>();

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
            zoom: this.options.zoom ?? 12, // starting zoom
        });

        map.on('load', () => {
            this.isLoaded = true;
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

    displayRoute(stageId: string, route: RouteFeature) {
        // TODO: rename to addRoute?
        console.log('The displayRoute function called for ', stageId);
        this.routes.set(stageId, route);
        const sourceId = this.routeSourceId(stageId);
        const layerId = this.routeLayerId(stageId);

        this.whenReady((map: MapLibreMap) => {
            const existingSource = map.getSource(sourceId) as GeoJSONSource | undefined;
            console.log('Existing source ', existingSource);
            if (existingSource) {
                existingSource.setData(route);
                this.applyRoutePaint(map, stageId);
                return;
            }
            console.log('Displaying route: ', stageId);

            map.addSource(sourceId, {
                type: 'geojson',
                data: route,
            });
            map.addLayer({
                id: layerId,
                type: 'line',
                source: sourceId,
                layout: {
                    'line-join': 'round',
                    'line-cap': 'round',
                },
                paint: {
                    // Avoid code duplication with applyRoutePaint
                    'line-color': stageId === this.selectedStageId ? '#1d4ed8' : '#64748b', // TODO: from stage
                    'line-width': stageId === this.selectedStageId ? 5 : 3.5,
                    'line-opacity': 0.9,
                },
            });

            map.on('mouseenter', layerId, () => {
                map.getCanvas().style.cursor = 'pointer';
            });

            map.on('mouseleave', layerId, () => {
                map.getCanvas().style.cursor = '';
            });
        });
    }

    removeRoute(stageId: string): void {
        this.routes.delete(stageId);
        const sourceId = this.routeSourceId(stageId);
        const layerId = this.routeLayerId(stageId);

        this.whenReady((map) => {
            if (map.getLayer(layerId)) map.removeLayer(layerId);
            if (map.getSource(sourceId)) map.removeSource(sourceId);
        });
    }

    setRouteVisibility(stageId: string, visible: boolean) {
        const layerId = this.routeLayerId(stageId);
        this.whenReady((map: MapLibreMap) => {
            if (map.getLayer(layerId)) {
                map.setLayoutProperty(layerId, 'visibility', visible ? 'visible' : 'none');
            }
        });
    }

    setSelectedRoute(stageId: string | null) {
        const previousStage = this.selectedStageId;
        if (previousStage === stageId) return;

        this.selectedStageId = stageId;
        this.whenReady((map: MapLibreMap) => {
            if (previousStage) this.applyRoutePaint(map, previousStage);
            if (this.selectedStageId) this.applyRoutePaint(map, this.selectedStageId);
        });
    }

    private routeSourceId(stageId: string) {
        return `route-source-${stageId}`;
    }

    private routeLayerId(stageId: string) {
        return `route-layer-${stageId}`;
    }

    private applyRoutePaint(map: MapLibreMap, stageId: string) {
        const layerId = this.routeLayerId(stageId);
        if (!map.getLayer(layerId)) return;
        const isSelected = stageId == this.selectedStageId;
        map.setPaintProperty(layerId, 'line-color', isSelected ? '#1d4ed8' : '#64748b'); // TODO define color on stage
        map.setPaintProperty(layerId, 'line-width', isSelected ? 5 : 3.5);
    }

    destroy() {
        this.pendingActions = [];
        this.routes.clear();
        this.isLoaded = false;
        this.map?.remove();
        this.map = null;
    }

    displayWaypointLayer(layerId: string, data: GeoJSON.FeatureCollection) {}
}
