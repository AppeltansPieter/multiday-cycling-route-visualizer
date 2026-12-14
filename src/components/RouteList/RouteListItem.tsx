import { Waypoint } from '../../types/Waypoint';
import { StageWaypointList } from './StageWaypointList';
import { useDistanceFormatter } from '../../hooks/useDistanceFormatter';

interface RouteListItemProps {
    stageId: string;
    visible: boolean;
    name: string;
    routeColor: string;
    selected: boolean;
    distanceKm?: number;
    elevationGain?: number;
    waypoints: Waypoint[];
    onToggleVisibility: (stageId: string) => void;
    onRemoveRoute?: (stageId: string) => void;
    onChangeColor: (stageId: string, color: string) => void;
    onSelectWaypoint?: (waypointId: string) => void;
}

export function RouteListItem({ stageId, visible, name, routeColor, selected, distanceKm, elevationGain, waypoints, onToggleVisibility, onRemoveRoute, onChangeColor, onSelectWaypoint }: RouteListItemProps) {
    const formatDistance = useDistanceFormatter();
    return (
        <li
            style={{
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
                padding: '0.4rem 0.5rem',
                borderRadius: '4px',
                backgroundColor: selected ? 'rgba(0, 195, 255, 0.14)' : '#ffffff',
                border: '1px solid #636363',
                minWidth: 0,
                maxWidth: '100%',
                flexDirection: 'column',
            }}
        >
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                    minWidth: 0,
                    width: '100%',
                }}
            >
                <label
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        minWidth: 0,
                        flex: '1 1 0%',
                        cursor: 'pointer',
                        opacity: visible ? 1 : 0.5,
                    }}
                >
                    <input
                        type="checkbox"
                        checked={visible}
                        onChange={() => onToggleVisibility(stageId)}
                        style={{ flexShrink: 0 }}
                    />
                    <span
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            minWidth: 0,
                            overflow: 'hidden',
                        }}
                    >
                        <span
                            style={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                            }}
                            title={name}
                        >
                            {name}
                        </span>
                        {/* Color picker on second line */}
                        <span
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.3rem',
                                fontSize: '0.75rem',
                                color: '#666',
                            }}
                        >
                            <span>Route color:</span>
                            <span
                                style={{
                                    position: 'relative',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                }}
                                title="Change route color"
                            >
                                <span
                                    style={{
                                        fontSize: '0.9rem',
                                        lineHeight: 1,
                                    }}
                                >
                                    ✎
                                </span>

                                <input
                                    type="color"
                                    value={routeColor || '#3388ff'}
                                    onChange={e =>
                                        onChangeColor(stageId, e.target.value)}
                                    onClick={e => e.stopPropagation()}
                                    style={{
                                        position: 'absolute',
                                        inset: 0,
                                        width: '100%',
                                        height: '100%',
                                        opacity: 0,
                                        cursor: 'pointer',
                                    }}
                                    aria-label={`Change color for ${name}`}
                                />
                            </span>
                        </span>
                        <span
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.3rem',
                                fontSize: '0.75rem',
                                color: '#666',
                            }}
                        >
                            <span>
                                {`D: ${formatDistance(distanceKm ? distanceKm * 1000 : undefined)} - E gain: ${elevationGain?.toPrecision(3)} m`}
                            </span>
                        </span>
                    </span>
                </label>

                {onRemoveRoute && (
                    <button
                        type="button"
                        onClick={() => onRemoveRoute(stageId)}
                        title={`Remove ${name}`}
                        aria-label={`Remove ${name}`}
                        style={{
                            border: 'none',
                            background: 'transparent',
                            cursor: 'pointer',
                            padding: '0 0.25rem',
                            flexShrink: 0,
                        }}
                    >
                        ×
                    </button>
                )}
            </div>
            {selected && (
                <StageWaypointList
                    waypoints={waypoints}
                    onSelectWaypoint={onSelectWaypoint}
                />
            )}
        </li>
    );
}
