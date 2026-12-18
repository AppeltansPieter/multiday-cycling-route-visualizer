import { useEffect, useRef, useState } from 'react';

interface EditableInputProps {
    value: string;
    onChangeValue: (value: string) => void;
}

export function EditableInput({ value, onChangeValue }: EditableInputProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [draftValue, setDraftValue] = useState(value);
    const inputRef = useRef<HTMLInputElement>(null);
    const cancelledRef = useRef(false);

    useEffect(() => {
        if (isEditing) {
            inputRef.current?.focus();
            inputRef.current?.select();
        }
    }, [isEditing]);

    const startEditing = () => {
        cancelledRef.current = false;
        setDraftValue(value);
        setIsEditing(true);
    };

    const commitEdit = () => {
        if (cancelledRef.current) {
            cancelledRef.current = false;
            return;
        }
        setIsEditing(false);
        const trimmed = draftValue.trim();
        if (!trimmed) {
            setDraftValue(value);
            return;
        }
        if (trimmed !== value) {
            onChangeValue(trimmed);
        }
    };

    const cancelEdit = () => {
        cancelledRef.current = true;
        setDraftValue(value);
        setIsEditing(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            commitEdit();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            cancelEdit();
        }
    };

    return (
        <>
            { isEditing
                ? (
                        <input
                            ref={inputRef}
                            type="text"
                            value={draftValue}
                            onChange={e => setDraftValue(e.target.value)}
                            onBlur={commitEdit}
                            onKeyDown={handleKeyDown}
                            aria-label="Edit stage name"
                            style={{
                                flex: 1,
                                minWidth: 0,
                                padding: '0.1rem 0.25rem',
                                fontSize: 'inherit',
                                fontFamily: 'inherit',
                            }}
                        />
                    )
                : (
                        <span
                            style={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                            }}
                            title={value}
                            onDoubleClick={startEditing}
                        >
                            {value}
                        </span>
                    ) }
        </>
    );
}
