import {
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    onSnapshot,
    query,
    orderBy,
    DocumentData,
    QuerySnapshot, where
} from 'firebase/firestore';
import { db } from '@/firebase';
import { Vehicle, Driver, VehicleFormData, DriverFormData } from '@/types/vehicle';

// Vehicle Collection Reference
const vehiclesCollection = collection(db, 'vehicles');
const driversCollection = collection(db, 'drivers');

// ============================================
// VEHICLE FUNCTIONS
// ============================================

/**
 * Add new vehicle to Firebase
 */
export const addVehicle = async (vehicleData: VehicleFormData): Promise<string> => {
    try {
        const docRef = await addDoc(vehiclesCollection, {
            ...vehicleData,
            capacity: parseInt(vehicleData.capacity),
            driverId: vehicleData.driverId || '',
            createdAt: new Date(),
            updatedAt: new Date()
        });
        return docRef.id;
    } catch (error) {
        console.error('Error adding vehicle:', error);
        throw error;
    }
};

/**
 * Update existing vehicle
 */
export const updateVehicle = async (id: string, vehicleData: VehicleFormData): Promise<void> => {
    try {
        const vehicleDoc = doc(db, 'vehicles', id);
        await updateDoc(vehicleDoc, {
            ...vehicleData,
            capacity: parseInt(vehicleData.capacity),
            updatedAt: new Date()
        });
    } catch (error) {
        console.error('Error updating vehicle:', error);
        throw error;
    }
};

/**
 * Delete vehicle
 */
export const deleteVehicle = async (id: string): Promise<void> => {
    try {
        const vehicleDoc = doc(db, 'vehicles', id);
        await deleteDoc(vehicleDoc);
    } catch (error) {
        console.error('Error deleting vehicle:', error);
        throw error;
    }
};

/**
 * Subscribe to real-time vehicle updates
 */
export const subscribeToVehicles = (callback: (vehicles: Vehicle[]) => void): (() => void) => {
    const q = query(vehiclesCollection, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q,
        (querySnapshot: QuerySnapshot<DocumentData>) => {
            const vehicles: Vehicle[] = [];
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                vehicles.push({
                    id: doc.id,
                    number: data.number,
                    model: data.model,
                    route: data.route,
                    capacity: data.capacity,
                    driverId: data.driverId,
                    createdAt: data.createdAt?.toDate() || new Date(),
                    updatedAt: data.updatedAt?.toDate() || new Date()
                } as Vehicle);
            });
            callback(vehicles);
        },
        (error) => {
            console.error('Error in vehicles subscription:', error);
        }
    );

    return unsubscribe;
};

// ============================================
// DRIVER FUNCTIONS
// ============================================

/**
 * Add new driver to Firebase
 */
export const addDriver = async (driverData: DriverFormData): Promise<string> => {
    try {
        const docRef = await addDoc(driversCollection, {
            ...driverData,
            experience: parseInt(driverData.experience),
            vehicleId: driverData.vehicleId || '',
            createdAt: new Date(),
            updatedAt: new Date()
        });
        return docRef.id;
    } catch (error) {
        console.error('Error adding driver:', error);
        throw error;
    }
};

/**
 * Update existing driver
 */
export const updateDriver = async (id: string, driverData: DriverFormData): Promise<void> => {
    try {
        const driverDoc = doc(db, 'drivers', id);
        await updateDoc(driverDoc, {
            ...driverData,
            experience: parseInt(driverData.experience),
            updatedAt: new Date()
        });
    } catch (error) {
        console.error('Error updating driver:', error);
        throw error;
    }
};

/**
 * Delete driver
 */
export const deleteDriver = async (id: string): Promise<void> => {
    try {
        const driverDoc = doc(db, 'drivers', id);
        await deleteDoc(driverDoc);
    } catch (error) {
        console.error('Error deleting driver:', error);
        throw error;
    }
};



export const getActiveVehiclesForBooking = (callback: (vehicles: any[]) => void) => {
    const vehiclesRef = collection(db, 'vehicles');
    const q = query(vehiclesRef,
        where('status', '==', 'active'),
        orderBy('number')
    );

    return onSnapshot(q, (snapshot) => {
        const vehicles = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        callback(vehicles);
    });
};

// Get available drivers
export const getAvailableDrivers = (callback: (drivers: any[]) => void) => {
    const driversRef = collection(db, 'drivers');
    const q = query(driversRef, orderBy('name'));

    return onSnapshot(q, (snapshot) => {
        const drivers = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        callback(drivers);
    });
};
/**
 * Subscribe to real-time driver updates
 */
export const subscribeToDrivers = (callback: (drivers: Driver[]) => void): (() => void) => {
    const q = query(driversCollection, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q,
        (querySnapshot: QuerySnapshot<DocumentData>) => {
            const drivers: Driver[] = [];
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                drivers.push({
                    id: doc.id,
                    name: data.name,
                    license: data.license,
                    phone: data.phone,
                    vehicleId: data.vehicleId,
                    experience: data.experience,
                    createdAt: data.createdAt?.toDate() || new Date(),
                    updatedAt: data.updatedAt?.toDate() || new Date()
                } as Driver);
            });
            callback(drivers);
        },
        (error) => {
            console.error('Error in drivers subscription:', error);
        }
    );

    return unsubscribe;
};