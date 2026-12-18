import { Route } from './Route';
// import { OnRoutePOIs } from './OnRoutePOI';
// import { WaypointGroup } from './Waypoint';

export interface Stage {
    id: string;
    name: string;
    route: Route;
    // onRoutePOIs?: OnRoutePOIs;
    // waypointGroups: WaypointGroup[];
}
