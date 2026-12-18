import { useState, useRef } from 'react';
import { RouteListItem } from './RouteListItem';
import { Waypoint } from '../../types/Waypoint';
import { Stage } from '../../types/Stage';
import { StageListItem } from './StageListItem';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCirclePlus } from '@fortawesome/free-solid-svg-icons';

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

export interface WaypointLayer {
    waypointLayerId: string;
    name: string;
}

interface TripOverviewProps {
    days: Stage[];
    onToggleVisibility: (stageId: string) => void;
    onRemoveStage?: (stageId: string) => void;
    onLoadGpx: (xml: string) => void;
    onChangeColor: (stageId: string, color: string) => void;
    onSelectWaypoint?: (waypointId: string) => void;
    onChangeStageName?: (stageId: string, newName: string) => void;
    onAddWaypointLayer: (stageId: string, name: string) => void;
}

export function RouteList({
    days,
    onToggleVisibility,
    onRemoveStage,
    onLoadGpx,
    onChangeColor,
    onSelectWaypoint,
    onChangeStageName,
    onAddWaypointLayer,
}: TripOverviewProps) {
    const [isExpanded, setIsExpanded] = useState(true);
    const fileInputRef = useRef(null);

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
                    Stages (
                    {
                        days.length // Count selected stages instead of all
                    }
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
                {days.map(stage => (
                    // <RouteListItem key={route.stageId} stageId={route.stageId} name={route.name} visible={route.visible} routeColor={route.color} selected={route.selected} distanceKm={route.length} elevationGain={route.elevationGain} waypoints={route.waypoints} onToggleVisibility={onToggleVisibility} onRemoveRoute={onRemoveRoute} onChangeColor={onChangeColor} onSelectWaypoint={onSelectWaypoint} />
                    <StageListItem key={stage.id} selected={true} stage={stage} onChangeStageName={onChangeStageName} onAddWaypointLayer={onAddWaypointLayer} onRemoveStage={onRemoveStage} />
                ))}
                <li key="add-extra-layer">

                    <input
                        type="file"
                        ref={fileInputRef}
                        accept=".gpx"
                        style={{ display: 'none' }}
                        onChange={async (e) => {
                            const input = e.currentTarget;
                            const file = input.files?.[0];
                            if (file) {
                                onLoadGpx(await file.text());
                            }
                            input.value = '';
                        }}
                    />
                    <a onClick={(e) => {
                        e.preventDefault();
                        fileInputRef.current?.click();
                    }}
                    >
                        <span>
                            <FontAwesomeIcon icon={faCirclePlus} />
                            {' '}
                            Add stage
                        </span>
                    </a>
                </li>
            </ul>
        </aside>
    );
}
