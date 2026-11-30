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

export function RouteLayer({
    mapService,
    stageId,
    route,
    visible = true,
    selected = false,
}: RouteLayerProps) {
    useEffect(() => {
        mapService.displayRoute(stageId, route);
    }, [mapService, stageId, route]);

    useEffect(() => {
        mapService.setRouteVisibility(stageId, visible);
    }, [mapService, stageId, visible]);

    useEffect(() => {
        if (selected) mapService.setSelectedRoute(stageId);
    }, [mapService, selected, stageId]);

    return null;
}
