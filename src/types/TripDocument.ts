import { Trip } from './Trip';
import { TripManifest } from './TripManifest';
import { TripPresentation } from './TripPresentation';

export interface TripDocument {
    trip: Trip;
    manifest: TripManifest;
    presentation: TripPresentation;
}
