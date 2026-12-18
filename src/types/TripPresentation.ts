export interface MapConfig {
    center: [number, number];
    zoom: number;
}

export interface StageDisplay {
    visible: boolean;
    color: string;
    // width: number;
    // opacity: number;
}

export interface TripPresentation {
    selectedStageId: string | null;
    mapConfig: MapConfig;
    stages: Map<string, StageDisplay>;
    // Also store selected/color here
}
