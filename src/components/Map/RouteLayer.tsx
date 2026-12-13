import { useEffect, useRef } from 'react';
import { MapService } from '../../services/MapService';
import { RouteFeature } from '../../types/Stage';

interface RouteLayerProps {
    mapService: MapService;
    stageId: string;
    route: RouteFeature;
    color?: string | undefined;
    visible?: boolean;
    fitOnMountOrChange?: boolean;
}

export function RouteLayer({ mapService, stageId, route, color = undefined, visible = true, fitOnMountOrChange = false }: RouteLayerProps) {
    const prevStageIdRef = useRef<string | null>(null);
    useEffect(() => {
        mapService.displayRoute(stageId, route, {});
        return () => {
            mapService.removeRoute(stageId);
        };
    }, [mapService, stageId, route]); // Pass route options? Combine with effects below?

    useEffect(() => {
        mapService.changeRouteAppearance(stageId, { color: color, visible: visible });
    }, [mapService, stageId, visible, color]);

    useEffect(() => {
        console.log('Zoom to route: ', fitOnMountOrChange);
        if (fitOnMountOrChange && prevStageIdRef.current !== stageId) {
            console.log('Zooming to route!');
            prevStageIdRef.current = stageId;
            mapService.zoomToRoute(stageId);
        }
    }, [mapService, stageId, fitOnMountOrChange]);

    return null;
}
