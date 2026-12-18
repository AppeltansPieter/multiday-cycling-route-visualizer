import { createEmptyTripDocument, createEmptyTripPresentation } from '../factories/TripFactory';
import { ManifestValidationError } from '../types/Errors/ManifestValidationError';
import { Stage } from '../types/Stage';
import { Trip } from '../types/Trip';
import { TripDocument } from '../types/TripDocument';
import { StageManifest, TripManifest } from '../types/TripManifest';
import { TripPresentation } from '../types/TripPresentation';
import { FileService } from './FileService';
import { GpxService } from './GpxService';

export class TripManager {
    constructor(private readonly files: FileService, private readonly gpxService: GpxService) {}

    public async loadTrip(folderPath: string): Promise<TripDocument> {
        // 1. Open/select trip folder
        // const resolvedFolder = folderPath ?? (await this.files.pickFolder());
        const resolvedFolder = folderPath;
        if (!resolvedFolder) throw new Error('No trip folder selected.');

        // 2. Read manifest: trip.json
        const manifestPath = await this.files.resolvePath(resolvedFolder, 'trip.json');
        if (!(await this.files.fileExists(manifestPath))) {
            throw new ManifestValidationError(`No trip.json file in ${resolvedFolder}`);
        }
        let parsed: unknown;
        try {
            // TODO: support different scheme versions for Trip
            parsed = await this.files.readJson<unknown>(manifestPath);
        } catch (err) {
            throw new ManifestValidationError(`Invalid JSON in trip.json ${err instanceof Error ? err.message : String(err)}`);
        }

        const validatedManifest = this.validateManifest(parsed);

        // Create default presentation
        const presentation: TripPresentation = createEmptyTripPresentation();
        for (const stage of validatedManifest.stages) {
            presentation.stages.set(stage.id, { visible: true, color: '#001aff' });
        }

        const trip: Trip = { id: validatedManifest.id, name: validatedManifest.name, stages: [] };
        for (const stageDescription of validatedManifest.stages) {
            const gpxData = await this.files.readText(await this.files.resolvePath(resolvedFolder, stageDescription.routeFile));
            trip.stages.push({
                id: stageDescription.id,
                name: stageDescription.name,
                route: this.gpxService.parseGpxToStage(gpxData),
            });
        }

        return { manifest: validatedManifest, presentation: presentation, trip: trip };
    }

    public async createEmptyTrip(folder: string, name: string): Promise<TripDocument> {
        return createEmptyTripDocument(name);
    }

    async loadOrCreateTrip(
        folder?: string,
        name?: string,
    ): Promise<{ document: TripDocument; folder: string }> {
        if (!folder) {
            const pickedFolder = await this.files.pickFolder();
            if (!pickedFolder) return;
            folder = pickedFolder;
        }
        try {
            return { document: await this.loadTrip(folder), folder: folder };
        } catch {
            return { document: await this.createEmptyTrip(folder, name ?? 'New stage'), folder: folder };
        }
    }

    public async saveManifest(folder: string, manifest: TripManifest) {
        const nextManifest: TripManifest = structuredClone(manifest);
        const validated = this.validateManifest(nextManifest);
        const manifestPath = await this.files.resolvePath(folder, 'trip.json');

        await this.files.writeJson(manifestPath, validated);
    }

    public async addStageFromGpx(folder: string, tripDocument: TripDocument, xml: string, color: string) {
        const stageId = crypto.randomUUID();
        const relativeFilePath = `gpx/${stageId}.gpx`;

        // Parse gpx file
        const route = this.gpxService.parseGpxToStage(xml, {});
        const stageName = route.name ?? `New Stage ${tripDocument.trip.stages.length}`;

        const newStage: Stage = {
            id: stageId,
            name: stageName,
            route: route,
            // waypointGroups: [],
        };
        // Write gpx file
        this.files.writeText(xml, await this.files.resolvePath(folder, relativeFilePath));

        const stageManifest: StageManifest = {
            id: stageId,
            name: stageName,
            routeFile: relativeFilePath,
        };
        // Add indirection in manifest
        return {
            trip: {
                ...tripDocument.trip,
                stages: [...tripDocument.trip.stages, newStage],
            },

            manifest: {
                ...tripDocument.manifest,
                stages: [
                    ...tripDocument.manifest.stages,
                    stageManifest,
                ],
            },

            presentation: {
                ...tripDocument.presentation,
                stages: {
                    ...tripDocument.presentation.stages,
                    [stageId]: {
                        visible: true,
                        color: color,
                    },
                },
            },
        };
    }

    public renameStage(tripDocument: TripDocument, stageId: string, newName: string): TripDocument {
        const stageExists = tripDocument.trip.stages.some(
            stage => stage.id === stageId,
        );

        if (!stageExists) {
            throw new Error(`Stage not found: ${stageId}`);
        }
        return {
            ...tripDocument,

            trip: {
                ...tripDocument.trip,
                stages: tripDocument.trip.stages.map(stage =>
                    stage.id === stageId
                        ? { ...stage, name: newName }
                        : stage),
            },

            manifest: {
                ...tripDocument.manifest,
                stages: tripDocument.manifest.stages.map(stage =>
                    stage.id === stageId
                        ? { ...stage, name: newName }
                        : stage),
            },
        };
    }

    public async removeStage(folder: string, tripDocument: TripDocument, stageId: string): Promise<TripDocument> {
        const stage = tripDocument.manifest.stages.find(
            stage => stage.id === stageId,
        );

        if (!stage) {
            throw new Error(`Stage not found: ${stageId}`);
        }

        const newPresentationStages = new Map(tripDocument.presentation.stages);
        newPresentationStages.delete(stageId);

        const updatedtripDocument: TripDocument = {
            ...tripDocument,

            trip: {
                ...tripDocument.trip,
                stages: tripDocument.trip.stages.filter(
                    stage => stage.id !== stageId,
                ),
            },

            manifest: {
                ...tripDocument.manifest,
                stages: tripDocument.manifest.stages.filter(
                    stage => stage.id !== stageId,
                ),
            },

            presentation: {
                ...tripDocument.presentation,
                stages: newPresentationStages,
            },
        };

        // Delete the file after constructing the new tripDocument.
        await this.files.deleteFile(
            await this.files.resolvePath(folder, stage.routeFile),
        );

        return updatedtripDocument;
    }

    private validateManifest(data: unknown): TripManifest {
        if (!data || typeof data !== 'object') {
            throw new ManifestValidationError('Manifest root must be an object.');
        }

        const record = data as Record<string, unknown>;

        if (typeof record.schemaVersion !== 'number') {
            throw new ManifestValidationError('Field "schemaVersion" must be a number.');
        }
        if (typeof record.id !== 'string' || record.id.trim() === '') {
            throw new ManifestValidationError('Field "id" must be a non-empty string.');
        }
        if (typeof record.name !== 'string' || record.name.trim() === '') {
            throw new ManifestValidationError('Field "name" must be a non-empty string.');
        }
        // if (typeof record.created !== 'string' || typeof record.modified !== 'string') {
        //     throw new ManifestValidationError('"created" and "modified" dates must be strings.');
        // }
        if (!Array.isArray(record.stages)) {
            throw new ManifestValidationError('Field "stages" must be an array.');
        }

        for (const [index, stage] of record.stages.entries()) {
            if (!stage || typeof stage !== 'object') {
                throw new ManifestValidationError(`Stage at index ${index} must be an object.`);
            }
            const s = stage as Record<string, unknown>;
            if (typeof s.id !== 'string' || typeof s.name !== 'string' || typeof s.routeFile !== 'string') {
                throw new ManifestValidationError(
                    `Stage at index ${index} requires string fields "id", "name", and "routeFile".`,
                );
            }
        }

        return data as TripManifest;
    }
};
