import { useCallback, useRef, useState } from 'react';

import { TripManager } from '../services/TripManager';
import { TripDocument } from '../types/TripDocument';
import { TripManifest } from '../types/TripManifest';

export interface TripAppState {
    document: TripDocument | null;
    activeFolder: string | null;

    revision: number;
    savedRevision: number;

    isLoading: boolean;
    isSaving: boolean;
    error: string | null;
}

export function isDirty(state: TripAppState): boolean {
    return state.revision !== state.savedRevision;
}

export function useTripController(
    tripService: TripManager,
) {
    const initialState: TripAppState = {
        document: null,
        activeFolder: null,
        revision: 0,
        savedRevision: 0,
        isLoading: false,
        isSaving: false,
        error: null,
    };

    const [state, setState] = useState(initialState);

    // Always contains the latest committed state.
    const stateRef = useRef(state); // TODO: why?

    // Serializes all document operations.
    const queueRef = useRef<Promise<void>>(
        Promise.resolve(),
    );

    const updateState = useCallback(
        (next: TripAppState) => {
            stateRef.current = next;
            setState(next);
        },
        [],
    );

    /**
   * Adds an operation to the queue.
   *
   * The queue continues even if a previous operation fails.
   * The caller still receives the original rejection.
   */
    const enqueue = useCallback(
        <T>(operation: () => Promise<T>): Promise<T> => {
            const result = queueRef.current.then(
                operation,
                operation,
            );

            queueRef.current = result.then(
                () => undefined,
                () => undefined,
            );

            return result;
        },
        [],
    );

    /**
   * Executes a document modification using the
   * latest document, not a document captured by React.
   */
    const modifyDocument = useCallback(
        (
            operation: (
                document: TripDocument,
                folder: string,
            ) => Promise<TripDocument> | TripDocument,
        ) => {
            return enqueue(async () => {
                const current = stateRef.current;

                if (!current.document || !current.activeFolder) {
                    throw new Error('No trip is currently open.');
                }

                try {
                    const updatedDocument = await operation(
                        current.document,
                        current.activeFolder,
                    );

                    updateState({
                        ...stateRef.current,
                        document: updatedDocument,
                        revision: stateRef.current.revision + 1,
                        error: null,
                    });

                    return updatedDocument;
                } catch (error) {
                    updateState({
                        ...stateRef.current,
                        error: getErrorMessage(error),
                    });

                    throw error;
                }
            });
        },
        [enqueue, updateState],
    );

    /**
   * Opens an existing trip or creates an empty one.
   */
    const openTrip = useCallback(
        (folder: string, name: string) => {
            updateState({
                ...stateRef.current,
                isLoading: true,
                error: null,
            });

            return enqueue(async () => {
                try {
                    const document
                        = await tripService.loadOrCreateTrip(
                            folder,
                            name,
                        );

                    updateState({
                        document,
                        activeFolder: folder,
                        revision: 0,
                        savedRevision: 0,
                        isLoading: false,
                        isSaving: false,
                        error: null,
                    });

                    return document;
                } catch (error) {
                    updateState({
                        ...stateRef.current,
                        isLoading: false,
                        error: getErrorMessage(error),
                    });

                    throw error;
                }
            });
        },
        [enqueue, tripService, updateState],
    );

    /**
   * Saves the current document.
   */
    const saveTrip = useCallback(() => {
        return enqueue(async () => {
            const current = stateRef.current;

            if (!current.document || !current.activeFolder) {
                return;
            }

            const documentToSave = current.document;
            const folderToSave = current.activeFolder;
            const revisionToSave = current.revision;

            updateState({
                ...current,
                isSaving: true,
                error: null,
            });

            try {
                await tripService.saveManifest(
                    folderToSave,
                    documentToSave.manifest,
                );

                const latest = stateRef.current;

                updateState({
                    ...latest,
                    savedRevision: revisionToSave,
                    isSaving: false,
                });
            } catch (error) {
                updateState({
                    ...stateRef.current,
                    isSaving: false,
                    error: getErrorMessage(error),
                });

                throw error;
            }
        });
    }, [enqueue, tripService, updateState]);

    /**
   * Add a GPX stage.
   */
    const addGpxStage = useCallback(
        (xml: string, stageName: string) => {
            return modifyDocument((document, folder) =>
                tripService.addStageFromGpx(
                    folder,
                    document,
                    xml,
                    stageName,
                ));
        },
        [modifyDocument, tripService],
    );

    /**
   * Rename a stage.
   */
    const renameStage = useCallback(
        (stageId: string, name: string) => {
            return modifyDocument(document =>
                tripService.renameStage(
                    document,
                    stageId,
                    name,
                ));
        },
        [modifyDocument, tripService],
    );

    /**
   * Remove a stage.
   */
    const removeStage = useCallback(
        (stageId: string) => {
            return modifyDocument((document, folder) =>
                tripService.removeStage(
                    folder,
                    document,
                    stageId,
                ));
        },
        [modifyDocument, tripService],
    );

    const loadOrCreateTrip = useCallback(() => {
        return enqueue(async () => {
            const { document, folder } = await tripService.loadOrCreateTrip(undefined, 'New trip');

            updateState({
                document: document,
                activeFolder: folder,
                revision: 0,
                savedRevision: 0,
                isLoading: false,
                isSaving: false,
                error: null,
            });
        });
    }, [tripService]);

    return {
        document: state.document,
        trip: state.document?.trip ?? null,
        manifest: state.document?.manifest ?? null,
        presentation: state.document?.presentation ?? null,

        activeFolder: state.activeFolder,

        isDirty: isDirty(state),
        isLoading: state.isLoading,
        isSaving: state.isSaving,
        error: state.error,

        openTrip,
        saveTrip,
        loadOrCreateTrip,
        addGpxStage,
        renameStage,
        removeStage,
    };
}

function getErrorMessage(error: unknown): string {
    return error instanceof Error
        ? error.message
        : String(error);
}
