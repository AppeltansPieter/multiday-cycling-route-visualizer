import { useEffect, useRef } from 'react';
import { MapService } from '../../services/MapService';
import { RouteFeature } from '../../types/Stage';

interface RouteLayerProps {
    mapService: MapService;
    stageId: string;
    route: RouteFeature;
    visible?: boolean;
    selected?: boolean;
}

export function RouteLayer({ mapService, stageId, route, visible = true }: RouteLayerProps) {
    useEffect(() => {
        mapService.displayRoute(stageId, route);
    }, [mapService, stageId, route]);

    useEffect(() => {
        mapService.setRouteVisibility(stageId, visible);
    }, [mapService, stageId, visible]);

    useEffect(() => {
        return () => {
            mapService.removeRoute(stageId);
        };
    }, [mapService, stageId]);

    return null;
}
