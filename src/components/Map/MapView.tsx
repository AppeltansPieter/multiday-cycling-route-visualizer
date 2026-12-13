import { useEffect, useImperativeHandle, useState, useRef, forwardRef } from 'react';
import { MapService } from '../../services/MapService';
import { RouteLayer } from './RouteLayer';
import { RouteFeature } from '../../types/Stage';
import { LngLat } from 'maplibre-gl';

export interface StageRouteItem {
    stageId: string;
    route: RouteFeature;
    visible?: boolean;
    color: string;
}

export interface MapViewHandle {
    zoomToRoute: (stageId: string) => void;
    zoomToAllRoutes: () => void;
}

export interface MapViewProps {
    styleUrl?: string;
    center?: [number, number];
    zoom?: number;
    routes: StageRouteItem[];
    activeStageId: string | null;
    // selectedWaypointId: string | null;
    // flyToSelectedWaypoint?: boolean;
    onSelectStage?: (stageId: string) => void;
    onSelectWaypoint?: (waypointId: string | null, layerId?: string) => void;
    onMapClick?: (lngLat: [number, number]) => void;
}

export const MapView = forwardRef<MapViewHandle, MapViewProps>(function MapView(
    { styleUrl, center, zoom, routes, activeStageId, onSelectStage, onSelectWaypoint, onMapClick },
    ref,
) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [mapService, setMapService] = useState<MapService | null>(null); // Use ref or use state -> check chat?

    useEffect(() => {
        mapService?.setSelectedRoute(activeStageId);
    }, [mapService, activeStageId]);

    useEffect(() => {
        mapService?.updateCallbacks({
            onRouteClick: (stageId) => {
                onSelectStage?.(stageId);
            },
            onWaypointClick: (waypointId) => {
                onSelectWaypoint?.(waypointId);
            },
            onMapClick: (lnglat) => {
                onMapClick?.(lnglat);
            },
        });
    }, [mapService, onSelectStage, onSelectWaypoint, onMapClick]);

    useEffect(() => {
        const el = containerRef.current;
        console.log('Calling MapView: ', Boolean(el));
        if (!el) return;
        console.log('After return!');

        const service = new MapService({
            style: styleUrl,
            center,
            zoom,
        });
        service.initialize(el);
        setMapService(service);

        return () => {
            service.destroy();
            setMapService(null);
        };
    }, []);

    return (
        <div style={{ flex: 1, height: '100%', position: 'relative' }}>
            <div ref={containerRef} style={{ width: '100%', height: '100%' }} />

            {mapService
                && routes.map(item => (
                    <RouteLayer
                        key={item.stageId}
                        mapService={mapService}
                        stageId={item.stageId}
                        route={item.route}
                        visible={item.visible ?? true}
                        fitOnMountOrChange={true}
                        color={item.color}
                    />
                ))}
        </div>
    );
});
