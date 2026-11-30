import { useEffect, useMemo, useRef, useState } from 'react';
import { Map, setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { invoke } from '@tauri-apps/api/core';
import './App.css';
import { MapView, MapViewHandle, StageRouteItem } from './components/Map/MapView';
import { GpxService } from './services/GpxService';
import { Stage } from './types/Stage';

// 1. Configure the maplibre-gl worker for Vite before rendering the component
setWorkerUrl(workerUrl);

const gpxService = new GpxService();

function App() {
    const mapViewRef = useRef<MapViewHandle>(null);

    const [stages, setStages] = useState<Stage[]>([]);
    const routes: StageRouteItem[] = useMemo(
        () =>
            stages.map((stage) => ({
                stageId: stage.id,
                route: stage.routeGeoJson,
                visible: true,
            })),
        [stages],
    );

    function handleGpxLoaded(xml: string) {
        const stage = gpxService.parseGpxToStage(xml, {});
        setStages((prev) => [...prev, stage]);
    }

    return (
        <main
            className="container"
            style={{ display: 'flex', flexDirection: 'row', height: '100vh', width: '100vw' }}
        >
            <h1>Multiday cycle tour planner</h1>
            <input
                type="file"
                accept=".gpx"
                onChange={async (e) => {
                    const input = e.currentTarget;
                    const file = e.currentTarget.files?.[0];
                    if (file) handleGpxLoaded(await file.text());
                    input.value = '';
                }}
            />
            <MapView
                ref={mapViewRef}
                styleUrl={undefined}
                zoom={12}
                center={[0.0, 0.0]}
                routes={routes}
                activeStageId={null}
            />
        </main>
    );
}

export default App;
