export type ScheduleStatus = "completed" | "running" | "upcoming";


export interface BusSchedule {
    id: string; // unique schedule id
    time: string; // e.g. "09:30"
    status: ScheduleStatus;
}


export interface BusRoute {
    id: string;
    routeNumber: string; // e.g. "101"
    from: string;
    to: string;
    via: string[]; // stops via
    distance: string; // e.g. "120 km"
    duration: string; // e.g. "3h 15m"
    price: number;
    schedule: BusSchedule[];
}


export interface BusLocation {
    id: string;
    routeId: string;
    routeNumber: string;
    routeName: string; // from - to
    latitude: number;
    longitude: number;
    time?: string;
}


export interface Booking {
    id: string;
    bookingNumber: string; // human-facing code
    routeId: string;
    routeNumber: string;
    route: string; // from-to
    time: string;
    passenger: string;
    seat: string;
    phone: string;
    price: number;
    createdAt: string;
}