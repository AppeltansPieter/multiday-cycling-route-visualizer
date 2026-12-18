import { useState, useRef, useEffect } from 'react';
import { EditableInput } from './Input/EditableText';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars, faFloppyDisk, faFolderOpen } from '@fortawesome/free-solid-svg-icons';

interface TripHeaderProps {
    name: string;
    onChangeTripName: (value: string) => void;
    onLoadTrip: () => void;
    onSaveTrip: () => void;
}

export function TripHeader({
    name,
    onChangeTripName,
    onLoadTrip,
    onSaveTrip,
}: TripHeaderProps) {
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    // Close menu when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (
                menuRef.current && !menuRef.current.contains(event.target as Node)
            ) {
                setMenuOpen(false);
            }
        }

        document.addEventListener('mousedown', handleClickOutside);

        return () =>
            document.removeEventListener(
                'mousedown',
                handleClickOutside,
            );
    }, []);

    const handleMenuAction = (action: () => void) => {
        setMenuOpen(false);
        action();
    };

    return (
        <header
            style={{
                position: 'relative',
                justifyContent: 'flex-end',
                display: 'flex',
                alignItems: 'center',
                padding: '0.6rem 1rem',
                borderBottom: '1px solid #d1d5db',
                backgroundColor: '#ffffff',
                minHeight: '40px',
            }}
        >
            {/* Trip name */}
            <h1
                style={{
                    position: 'absolute',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    margin: 0,
                    fontSize: '1.25rem',
                }}
            >
                <EditableInput
                    value={name}
                    onChangeValue={onChangeTripName}
                />
            </h1>

            {/* Actions menu */}
            <div
                ref={menuRef}
                style={{ position: 'relative' }}
            >
                <button
                    type="button"
                    onClick={() => setMenuOpen(open => !open)}
                    aria-label="Trip menu"
                    aria-expanded={menuOpen}
                    style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '1.5rem',
                        padding: '0.25rem 0.6rem',
                        borderRadius: '6px',
                        color: '#374151',
                    }}
                >
                    <FontAwesomeIcon icon={faBars} />
                </button>

                {menuOpen && (
                    <div
                        role="menu"
                        style={{
                            position: 'absolute',
                            top: '100%',
                            right: 0,
                            marginTop: '0.4rem',
                            minWidth: '170px',
                            backgroundColor: '#ffffff',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
                            zIndex: 100,
                            overflow: 'hidden',
                        }}
                    >
                        <button
                            type="button"
                            role="menuitem"
                            onClick={() =>
                                handleMenuAction(onLoadTrip)}
                            style={menuItemStyle}
                        >
                            <FontAwesomeIcon icon={faFolderOpen} />
                            Load trip
                        </button>
                        <button
                            type="button"
                            role="menuitem"
                            onClick={() =>
                                handleMenuAction(onSaveTrip)}
                            style={menuItemStyle}
                        >
                            <FontAwesomeIcon icon={faFloppyDisk} />
                            Save trip
                        </button>

                        {/* TODO: Save to zip */}
                    </div>
                )}
            </div>
        </header>
    );
}

const menuItemStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
    width: '100%',
    padding: '0.7rem 1rem',
    border: 'none',
    backgroundColor: '#ffffff',
    cursor: 'pointer',
    textAlign: 'left',
    fontSize: '0.9rem',
    color: '#374151',
};
