// Type: code/typescript
// React Context to provide bookings + CRUD functions via services
import React, { createContext, useContext, useEffect, useState } from "react";
import type { Booking, BusLocation } from "@/types/booking";
import {
    createBooking,
    cancelBooking,
    onUserBookingsSnapshot,
    getBookingsByUserOnce,
    onRunningBusesSnapshot,
    getRunningBusesOnce,
    upsertBusLocation,
} from "@/services/bookingService";

type BookingContextValue = {
    bookings: Booking[];
    runningBuses: BusLocation[];
    createNewBooking: (payload: Omit<Booking, "id" | "createdAt">) => Promise<void>;
    cancelBookingById: (id: string) => Promise<void>;
    refreshBookings: () => Promise<void>;
    refreshRunningBuses: () => Promise<void>;
};

const BookingContext = createContext<BookingContextValue | undefined>(undefined);

/**
 * Props:
 * - userId: string (required) -> which user's bookings to subscribe to
 */
export const BookingProvider: React.FC<{ userId: string; children: React.ReactNode }> = ({ userId, children }) => {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [runningBuses, setRunningBuses] = useState<BusLocation[]>([]);

    useEffect(() => {
        if (!userId) return;
        let unsubBookings: (() => void) | undefined = undefined;
        try {
            unsubBookings = onUserBookingsSnapshot(userId, (bs) => setBookings(bs));
        } catch (err) {
            console.warn("Booking listener error:", err);
        }

        // initial fetch fallback
        getBookingsByUserOnce(userId).then((bs) => setBookings(bs)).catch(() => {});

        // running buses realtime
        const unsubBuses = onRunningBusesSnapshot((b) => setRunningBuses(b));
        getRunningBusesOnce().then((b) => setRunningBuses(b)).catch(() => {});

        return () => {
            if (unsubBookings) unsubBookings();
            unsubBuses();
        };
    }, [userId]);

    const createNewBooking = async (payload: Omit<Booking, "id" | "createdAt">) => {
        // create booking via service
        await createBooking(payload);
        // realtime listener will update bookings automatically
    };

    const cancelBookingById = async (id: string) => {
        await cancelBooking(id);
    };

    const refreshBookings = async () => {
        const bs = await getBookingsByUserOnce(userId);
        setBookings(bs);
    };

    const refreshRunningBuses = async () => {
        const b = await getRunningBusesOnce();
        setRunningBuses(b);
    };

    return (
        <BookingContext.Provider
            value={{
                bookings,
                runningBuses,
                createNewBooking,
                cancelBookingById,
                refreshBookings,
                refreshRunningBuses,
            }}
        >
            {children}
        </BookingContext.Provider>
    );
};

export function useBooking() {
    const ctx = useContext(BookingContext);
    if (!ctx) throw new Error("useBooking must be used inside BookingProvider");
    return ctx;
}
