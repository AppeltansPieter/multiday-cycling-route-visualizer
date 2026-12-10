import { useEffect, useMemo, useRef, useState } from 'react';
import { Map, setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { invoke } from '@tauri-apps/api/core';
import './App.css';
import { MapView, MapViewHandle, StageRouteItem } from './components/Map/MapView';
import { RouteList, type RouteListItem } from './components/RouteList';
import { GpxService } from './services/GpxService';
import { Stage } from './types/Stage';

// 1. Configure the maplibre-gl worker for Vite before rendering the component
setWorkerUrl(workerUrl);

const gpxService = new GpxService();

function App() {
    const mapViewRef = useRef<MapViewHandle>(null);

    const [stages, setStages] = useState<Stage[]>([]);
    const [hiddenStageIds, setHiddenStageIds] = useState<Set<string>>(() => new Set()); // Integrate into single state
    const routes: StageRouteItem[] = useMemo(
        () =>
            stages.map(stage => ({
                stageId: stage.id,
                route: stage.routeGeoJson,
                visible: !hiddenStageIds.has(stage.id),
            })),
        [stages, hiddenStageIds],
    );

    const routeListItems: RouteListItem[] = useMemo(
        // Avoid duplicate lists?
        () =>
            stages.map((stage, index) => ({
                stageId: stage.id,
                name: stage.name ?? `Route ${index + 1}`,
                visible: !hiddenStageIds.has(stage.id),
            })),
        [stages, hiddenStageIds],
    );

    function handleGpxLoaded(xml: string) {
        // TODO: handle duplicate file upload
        const stage = gpxService.parseGpxToStage(xml, {});
        setStages(prev => [...prev, stage]);
    }

    function handleToggleVisibility(stageId: string) {
        setHiddenStageIds((prev) => {
            const next = new Set(prev);
            if (next.has(stageId)) {
                next.delete(stageId);
            } else {
                next.add(stageId);
            }
            return next;
        });
    }

    function handleRemoveRoute(stageId: string) {
        setStages(prev => prev.filter(stage => stage.id !== stageId));
        setHiddenStageIds((prev) => {
            const next = new Set(prev);
            next.delete(stageId);
            return next;
        });
    }

    return (
        <main
            className="container"
            style={{
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                width: '100%',
                overflow: 'hidden',
            }}
        >
            <header
                style={{
                    padding: '0.6rem 1rem',
                    borderBottom: '1px solid #d1d5db',
                    backgroundColor: '#ffffff',
                }}
            >
                <h1 style={{ margin: 0, fontSize: '1.25rem' }}>Multiday cycle tour planner</h1>
            </header>

            <div style={{ display: 'flex', flexDirection: 'row', flex: 1, minHeight: 0 }}>
                <RouteList
                    routes={routeListItems}
                    onToggleVisibility={handleToggleVisibility}
                    onRemoveRoute={handleRemoveRoute}
                    onGpxLoaded={handleGpxLoaded}
                />

                <div style={{ flex: 1, minWidth: 0, minHeight: 0 }}>
                    <MapView
                        ref={mapViewRef}
                        styleUrl={undefined}
                        zoom={12}
                        center={[0.0, 0.0]}
                        routes={routes}
                        activeStageId={null}
                    />
                </div>
            </div>
        </main>
    );
}

export default App;
