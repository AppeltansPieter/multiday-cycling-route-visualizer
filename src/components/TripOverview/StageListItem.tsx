import { Stage } from '../../types/Stage';
import { useDistanceFormatter } from '../../hooks/useDistanceFormatter';
import { StageWaypointList } from './StageWaypointList';
import { WaypointList } from './WaypointList';
import { EditableInput } from '../Input/EditableText';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrashCan, faMountain } from '@fortawesome/free-solid-svg-icons';
import { useElevationFormatter } from '../../hooks/useElevationFormatter';

interface StageListItemProps {
    selected: boolean;
    stage: Stage;
    onChangeStageName: (stageId: string, newName: string) => void;
    onAddWaypointLayer: (stageId: string, name: string) => void;
    onRemoveStage: (stageId: string) => void;
}

export function StageListItem({ selected, stage, onChangeStageName, onAddWaypointLayer, onRemoveStage }: StageListItemProps) {
    const formatDistance = useDistanceFormatter();
    const formatElevation = useElevationFormatter();

    return (
        <li
            style={{
                boxSizing: 'border-box',
                display: 'flex',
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
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                    minWidth: 0,
                    width: '100%',
                }}
            >
                <EditableInput value={stage.name} onChangeValue={value => onChangeStageName(stage.id, value)} />
                <button
                    type="button"
                    onClick={() => onRemoveStage(stage.id)}
                    title={`Remove ${stage.name}`}
                    aria-label={`Remove ${stage.name}`}
                    style={{
                        border: 'none',
                        background: 'transparent',
                        cursor: 'pointer',
                        padding: '0 0.25rem',
                        flexShrink: 0,
                    }}
                >
                    <FontAwesomeIcon icon={faTrashCan} />
                </button>
            </div>
            <div>
                <span
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                        fontSize: '0.75rem',
                        color: '#666',
                    }}
                >
                    {`D: ${formatDistance(stage.route.stats.distanceKm ? stage.route.stats.distanceKm * 1000 : undefined)} - `}
                    <FontAwesomeIcon icon={faMountain} />
                    {' '}
                    {formatElevation(stage.route.stats.elevationGainM)}
                </span>
            </div>
            {selected && (
                <StageWaypointList
                    waypoints={stage.route.waypoints}
                    // onSelectWaypoint={onSelectWaypoint}
                />
            )}
            {selected && stage.waypointGroups?.map((group) => {
                return (
                    <WaypointList key={group.id} name={group.name} waypoints={group.waypoints} />
                );
            })}
            <div
                style={{
                    textAlign: 'left',
                }}
            >
                <button onClick={() => onAddWaypointLayer(stage.id, 'hello')}>
                    Add layer
                </button>
            </div>
        </li>
    );
}
