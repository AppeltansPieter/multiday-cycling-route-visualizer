import type { Position } from 'geojson';

export enum POICategory {
    Castle = 'Castle',
    Church = 'Church',
    Hotel = 'Hotel',
    Shop = 'Shop',
    Bar = 'Bar',
    WaterTap = 'Water tap',
    Other = 'Other',
}

export interface OnRoutePOIs {
    id: string;
    name: string;
    description?: string;
    category: POICategory;
    coordinates: Position;
    distanceAlongRoute?: number;
    distanceToRoute?: number;
}
