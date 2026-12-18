import { act, useEffect, useMemo, useRef, useState } from 'react';
import { setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { invoke } from '@tauri-apps/api/core';
import './App.css';
import { MapView, MapViewHandle, StageRouteItem } from './components/Map/MapView';
import { RouteList, RouteListElement } from './components/TripOverview/RouteList';
import { GpxService } from './services/GpxService';
import { Route } from './types/Route';
import { SettingsContext } from './contexts/SettingsContext';
import { Stage } from './types/Stage';
import { random } from '@turf/turf';
import { WaypointGroup } from './types/Waypoint';
import { Trip } from './types/Trip';
import { TripHeader } from './components/TripHeader';
import { TripManager } from './services/TripManager';
import { FileService } from './services/FileService';
import { useTripController } from './hooks/useTripController';

// 1. Configure the maplibre-gl worker for Vite before rendering the component
setWorkerUrl(workerUrl);

const gpxService = new GpxService();

function App() {
    const settings = {
        // distanceUnit: 'metric' as const,
        unitSystem: 'imperial' as const,
    };

    const mapViewRef = useRef<MapViewHandle>(null);

    const tripRepository = new FileService();

    const gpxService = new GpxService();

    const tripService = new TripManager(
        tripRepository,
        gpxService,
    );

    const {
        trip,
        manifest,
        presentation,
        isDirty,
        isLoading,
        isSaving,
        error,

        openTrip,
        saveTrip,
        loadOrCreateTrip,
        addGpxStage,
        renameStage,
        removeStage,
    } = useTripController(tripService);

    const handleOpenTrip = async () => {
        const folder = await tripRepository.pickFolder();
        if (!folder) return;

        try {
            await openTrip(folder, 'My cycling trip');
        } catch (error) {
            console.error('Could not open trip', error);
        }
    };

    const handleAddGpx = async (xml: string) => {
        console.log('Adding gpx');
        try {
            await addGpxStage(xml, 'New stage');
        } catch (error) {
            console.error('Could not import GPX', error);
        }
    };

    const handleSaveTrip = async () => {
        try {
            await saveTrip();
        } catch (error) {
            console.error('Could not open trip', error);
        }
    };

    // Integrate into single state?
    const [tripA, setTrip] = useState<Trip>({ id: crypto.randomUUID(), name: 'New trip', stages: [] });
    const [days, setDays] = useState<Stage[]>([]); // TODO: better name
    const [stages, setStages] = useState<Route[]>([]);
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

    function handleChangeStageName(stageId: string, newName: string) {
        const newStages = days.slice();
        for (const stage of newStages) {
            if (stage.id === stageId) {
                stage.name = newName;
            }
        }
        setDays(newStages);
    }

    function handeAddWaypointLayer(stageId: string, name: string) {
        const newStages = days.slice();
        for (const stage of newStages) {
            // if (stage.id === stageId) {
            //     stage.waypointGroups.push(new WaypointGroup(crypto.randomUUID(), name));
            // }
        }
        setDays(newStages);
    }

    const routes: StageRouteItem[] = useMemo(
        () =>
            days.map(stage => ({
                stageId: stage.id,
                route: stage.route.routeGeoJson,
                visible: !hiddenStageIds.has(stage.id),
                color: stageColors.get(stage.id) ?? '#1000f7',
            })),
        [days, hiddenStageIds, stageColors],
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

    function handleLoadGpx(xml: string) {
        // TODO: handle duplicate file upload
        const route = gpxService.parseGpxToStage(xml, {});
        const newDay: Stage = {
            id: crypto.randomUUID(),
            name: route.name ?? `Stage ${days.length}`,
            route: route,
            // waypointGroups: [],
        };
        setDays(prev => [...prev, newDay]);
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

    function handleRemoveStage(stageId: string) {
        console.log(`Removing stage with id: ${stageId}`);
        console.log(`Stages: ${stages}`);
        setDays(prev => prev.filter(stage => stage.id !== stageId));
        setHiddenStageIds((prev) => {
            const next = new Set(prev);
            next.delete(stageId);
            return next;
        });
    }

    function handleChangeTripName(name: string) {
        const newTrip = { ...tripA };
        newTrip.name = name;
        setTrip(newTrip);
    }

    loadOrCreateTrip();

    return (
        <SettingsContext.Provider value={settings}>
            <TripHeader
                name={trip?.name ?? 'New trip'}
                onChangeTripName={handleChangeTripName}
                onLoadTrip={() => {
                    console.log('Load trip clicked!');
                    handleOpenTrip();
                }}
                onSaveTrip={() => {
                    console.log('Save trip clicked!');
                    handleSaveTrip();
                }}
            />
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

                <div style={{ display: 'flex', flexDirection: 'row', flex: 1, minHeight: 0 }}>
                    <RouteList
                        days={trip?.stages ?? []}
                        onToggleVisibility={handleToggleVisibility}
                        onRemoveStage={handleRemoveStage}
                        onLoadGpx={handleAddGpx}
                        onChangeColor={handleChangeColor}
                        onChangeStageName={handleChangeStageName}
                        onAddWaypointLayer={handeAddWaypointLayer}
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
