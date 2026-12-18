import { Waypoint } from '../../types/Waypoint';
import { EditableInput } from '../Input/EditableText';

interface WaypointListProps {
    name: string;
    waypoints: Waypoint[];
}

export function WaypointList({ name, waypoints }: WaypointListProps) {
    return (
        <div
            style={{
                marginTop: '0.35rem',
                paddingTop: '0.35rem',
                borderTop: '1px solid rgba(0, 0, 0, 0.12)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.25rem',
                minWidth: 0,
                width: '100%',
            }}
        >
            <span
                style={{
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    color: '#444',
                    textTransform: 'uppercase',
                    letterSpacing: '0.03em',
                }}
            >
                <EditableInput value={name} onChangeValue={(value: string) => console.log(`New name ${value}`)} />
                {' ('}
                {waypoints.length}
                {')'}
            </span>

            <ul
                style={{
                    listStyle: 'none',
                    margin: 0,
                    padding: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.2rem',
                    minWidth: 0,
                }}
            >
                {waypoints.map(wp => (
                    <li
                        key={wp.id}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.4rem',
                            fontSize: '0.75rem',
                            color: '#333',
                            minWidth: 0,
                            overflow: 'hidden',
                        }}
                    >
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                // onSelectWaypoint?.(wp.id);
                            }}
                            title={wp.description ? `${wp.name} — ${wp.description}` : wp.name}
                            style={{
                                border: 'none',
                                padding: '0.1rem 0',
                                // cursor: onSelectWaypoint ? 'pointer' : 'default',
                                display: 'flex',
                                textAlign: 'left',
                                alignItems: 'baseline',
                                gap: '0.3rem',
                                overflow: 'hidden',
                                whiteSpace: 'nowrap',
                                flex: '1 1 0%',
                                minWidth: 0,
                                color: 'inherit',
                                fontSize: 'inherit',
                                appearance: 'none',
                                WebkitAppearance: 'none',
                                background: 'none',
                                backgroundColor: 'transparent',
                                boxShadow: 'none',
                            }}
                        >
                            <span
                                style={{
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                    minWidth: 0,
                                    display: 'block',
                                    flex: '0 1 auto',
                                }}
                            >
                                {wp.name}
                            </span>
                            <span
                                style={{
                                    color: '#666',
                                    flexShrink: 0,
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                (
                                {wp.category}
                                )
                            </span>
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}
