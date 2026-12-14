import { useState } from 'react';
import { RouteListItem } from './RouteListItem';
import { Waypoint } from '../../types/Waypoint';

export interface RouteListElement {
    stageId: string;
    name: string;
    visible: boolean;
    color: string;
    selected: boolean;
    length?: number;
    elevationGain?: number;
    waypoints: Waypoint[];
}

interface RouteListProps {
    routes: RouteListElement[];
    onToggleVisibility: (stageId: string) => void;
    onRemoveRoute?: (stageId: string) => void;
    onGpxLoaded: (xml: string) => void;
    onChangeColor: (stageId: string, color: string) => void;
    onSelectWaypoint?: (waypointId: string) => void;
}

export function RouteList({
    routes,
    onToggleVisibility,
    onRemoveRoute,
    onGpxLoaded,
    onChangeColor,
    onSelectWaypoint,
}: RouteListProps) {
    const [isExpanded, setIsExpanded] = useState(true);

    if (!isExpanded) {
        return (
            <aside
                aria-label="Routes collapsed"
                style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    padding: '0.5rem',
                    borderRight: '1px solid #d1d5db',
                    backgroundColor: '#f9fafb',
                }}
            >
                <button
                    type="button"
                    onClick={() => setIsExpanded(true)}
                    title="Expand route list"
                    aria-label="Expand route list"
                    style={{
                        padding: '0.35rem 0.6rem',
                        cursor: 'pointer',
                    }}
                >
                    &gt;
                </button>
            </aside>
        );
    }

    return (
        <aside
            aria-label="Route list"
            style={{
                boxSizing: 'border-box',
                width: '260px',
                minWidth: '220px',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                padding: '0.75rem',
                borderRight: '1px solid #d1d5db',
                backgroundColor: '#f9fafb',
                overflowY: 'auto',
                overflowX: 'hidden',
            }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>
                    Routes (
                    {routes.length}
                    )
                </strong>
                <button
                    type="button"
                    onClick={() => setIsExpanded(false)}
                    title="Collapse route list"
                    aria-label="Collapse route list"
                    style={{ padding: '0.2rem 0.5rem', cursor: 'pointer', flexShrink: 0 }}
                >
                    &lt;
                </button>
            </div>

            <input
                type="file"
                accept=".gpx"
                onChange={async (e) => {
                    const input = e.currentTarget;
                    const file = input.files?.[0];
                    if (file) {
                        onGpxLoaded(await file.text());
                    }
                    input.value = '';
                }}
            />

            <ul
                style={{
                    listStyle: 'none',
                    margin: 0,
                    padding: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.4rem',
                    minWidth: 0,
                }}
            >
                {routes.map(route => (
                    <RouteListItem key={route.stageId} stageId={route.stageId} name={route.name} visible={route.visible} routeColor={route.color} selected={route.selected} distanceKm={route.length} elevationGain={route.elevationGain} waypoints={route.waypoints} onToggleVisibility={onToggleVisibility} onRemoveRoute={onRemoveRoute} onChangeColor={onChangeColor} onSelectWaypoint={onSelectWaypoint} />
                ))}
            </ul>
        </aside>
    );
}
