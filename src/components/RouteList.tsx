import { useState } from 'react';

export interface RouteListItem {
    stageId: string;
    name: string;
    visible: boolean;
}

export interface RouteListProps {
    routes: RouteListItem[];
    onToggleVisibility: (stageId: string) => void;
    onRemoveRoute?: (stageId: string) => void;
    onGpxLoaded: (xml: string) => void;
}

export function RouteList({
    routes,
    onToggleVisibility,
    onRemoveRoute,
    onGpxLoaded,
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
                    <li
                        key={route.stageId}
                        style={{
                            boxSizing: 'border-box',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.5rem',
                            padding: '0.4rem 0.5rem',
                            borderRadius: '4px',
                            backgroundColor: '#ffffff',
                            border: '1px solid #636363',
                            minWidth: 0,
                            maxWidth: '100%',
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
                                opacity: route.visible ? 1 : 0.5,
                            }}
                        >
                            <input
                                type="checkbox"
                                checked={route.visible}
                                onChange={() => onToggleVisibility(route.stageId)}
                                style={{ flexShrink: 0 }}
                            />
                            <span
                                style={{
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                }}
                                title="{route.name}"
                            >
                                {route.name}
                            </span>
                        </label>

                        {onRemoveRoute && (
                            <button
                                type="button"
                                onClick={() => onRemoveRoute(route.stageId)}
                                title={`Remove ${route.name}`}
                                aria-label={`Remove ${route.name}`}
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
                    </li>
                ))}
            </ul>
        </aside>
    );
}
