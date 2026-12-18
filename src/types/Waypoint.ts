import type { Position } from 'geojson';

export enum WaypointCategory {
    Castle = 'Castle',
    Church = 'Church',
    Hotel = 'Hotel',
    Shop = 'Shop',
    Bar = 'Bar',
    WaterTap = 'Water tap',
    Other = 'Other',
}

export interface Waypoint {
    id: string;
    name: string;
    description?: string;
    category: WaypointCategory;
    coordinates: Position;
    distanceAlongRoute?: number;
    distanceToRoute?: number;
}

export class WaypointGroup {
    id: string;
    name: string;
    waypoints: Waypoint[];

    constructor(id: string, name: string) {
        this.id = id;
        this.name = name;
        this.waypoints = [];
    }
}
