import { act, useEffect, useMemo, useRef, useState } from 'react';
import { setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { invoke } from '@tauri-apps/api/core';
import './App.css';
import { MapView, MapViewHandle, StageRouteItem } from './components/Map/MapView';
import { RouteList, RouteListElement } from './components/RouteList/RouteList';
import { GpxService } from './services/GpxService';
import { Stage } from './types/Stage';
import { SettingsContext } from './contexts/SettingsContext';

// 1. Configure the maplibre-gl worker for Vite before rendering the component
setWorkerUrl(workerUrl);

const gpxService = new GpxService();

function App() {
    const settings = {
        distanceUnit: 'metric' as const,
        // distanceUnit: 'imperial' as const,
    };

    const mapViewRef = useRef<MapViewHandle>(null);

    // Integrate into single state?
    const [stages, setStages] = useState<Stage[]>([]);
    const [hiddenStageIds, setHiddenStageIds] = useState<Set<string>>(() => new Set());
    const [stageColors, setStageColors] = useState<Map<string, string>>(() => new Map());

    const [activeStageId, setActiveStageId] = useState<string | null>(null);

    function onSelectStage(stageId: string) {
        console.log('Selected stage: ', stageId);
        setActiveStageId(stageId);
    }

    function handleChangeColor(stageId: string, color: string) {
        const colors = structuredClone(stageColors);
        colors.set(stageId, color);
        setStageColors(colors);
    }

    const routes: StageRouteItem[] = useMemo(
        () =>
            stages.map(stage => ({
                stageId: stage.id,
                route: stage.routeGeoJson,
                visible: !hiddenStageIds.has(stage.id),
                color: stageColors.get(stage.id) ?? '#1000f7',
            })),
        [stages, hiddenStageIds, stageColors],
    );

    const routeListElements: RouteListElement[] = useMemo(
        // Avoid duplicate lists?
        () =>
            stages.map((stage, index) => ({
                stageId: stage.id,
                name: stage.name ?? `Route ${index + 1}`,
                visible: !hiddenStageIds.has(stage.id),
                color: stageColors.get(stage.id) ?? '#1000f7',
                selected: stage.id === activeStageId,
                length: stage.stats.distanceKm,
                elevationGain: stage.stats.elevationGainM,
                waypoints: stage.waypoints,
            })),
        [stages, hiddenStageIds, stageColors, activeStageId],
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
        <SettingsContext.Provider value={settings}>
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
                        routes={routeListElements}
                        onToggleVisibility={handleToggleVisibility}
                        onRemoveRoute={handleRemoveRoute}
                        onGpxLoaded={handleGpxLoaded}
                        onChangeColor={handleChangeColor}
                    />

                    <div style={{ flex: 1, minWidth: 0, minHeight: 0 }}>
                        <MapView
                            ref={mapViewRef}
                            styleUrl={undefined}
                            zoom={3}
                            center={[14.4, 50.1]}
                            routes={routes}
                            activeStageId={activeStageId}
                            onSelectStage={onSelectStage}
                        />
                    </div>
                </div>
            </main>
        </SettingsContext.Provider>
    );
}

export default App;
