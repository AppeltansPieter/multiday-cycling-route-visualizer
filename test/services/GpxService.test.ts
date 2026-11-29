import { beforeEach, describe, expect, test } from 'vitest';
import { GpxService } from '../../src/services/GpxService';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { readFileSync } from 'node:fs';
import { distance } from '@turf/turf';

describe('GpxService', () => {
    let service: GpxService;
    const __dirname = dirname(fileURLToPath(import.meta.url));
    const testCases = [
        {
            file: './fixtures/single_segment.gpx',
            expected: {
                name: 'Stage 1: Meuse Valley',
                description: 'Flat warm-up stage',
                waypoints: [
                    {
                        name: 'Coffee Stop',
                        coordinates: [50.977, 5.792, 35],
                    },
                ],
                bounds: [5.79, 50.975, 5.795, 50.985],
                distanceKM: 1.251,
                elevationGainM: 8.0,
                elevationLossM: 4.0,
                minElevationM: 32.0,
                maxElevationM: 40.0,
            },
        },
        {
            file: './fixtures/multi_segment.gpx',
            expected: {
                name: 'Ferry Split Track',
                description: undefined,
                waypoints: [],
                bounds: [5.79, 50.975, 5.799, 50.986],
                distanceKM: 0.854,
                elevationLossM: 8.0,
                elevationGainM: 3.0,
                minElevationM: 32.0,
                maxElevationM: 50.0,
            },
        },
        {
            file: './fixtures/komoot1.gpx',
            expected: {
                name: 'Fietsen Berlijn - D1a Dorne - Wesel',
                description: undefined,
                waypoints: [
                    {
                        name: 'Buste van Dr. M. Neyens',
                        coordinates: [51.177542, 5.896188],
                    },
                ],
                bounds: [5.626115, 51.035317, 6.629019, 51.656485],
                distanceKM: 125.89,
                elevationGainM: 239,
                elevationLossM: 286,
                minElevationM: 12,
                maxElevationM: 85,
            },
        },
    ];

    beforeEach(() => {
        service = new GpxService();
    });

    test.each(testCases)('parses $file correctly', ({ file, expected }) => {
        const gpxContent = readFileSync(join(__dirname, file), 'utf-8');
        const stage = service.parseGpxToStage(gpxContent, {});

        expect(stage.name).toBe(expected.name);
        expect(stage.description).toBe(expected.description);
        expect(stage.waypoints.length).toBe(expected.waypoints.length);

        expect(stage.bounds).toHaveLength(4);
        stage.bounds?.forEach((value, i) => {
            expect(value).toBeCloseTo(expected.bounds[i], 4);
        });
        expect(stage.stats.distanceKm).toBeCloseTo(expected.distanceKM);
        expect(stage.stats.elevationGainM).toBeCloseTo(expected.elevationGainM, 0);
        expect(stage.stats.elevationLossM).toBeCloseTo(expected.elevationLossM, 0);
        expect(stage.stats.minElevationM).toBeCloseTo(expected.minElevationM, 0);
        expect(stage.stats.maxElevationM).toBeCloseTo(expected.maxElevationM, 0);
    });
});
