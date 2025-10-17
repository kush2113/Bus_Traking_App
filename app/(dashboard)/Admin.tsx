import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
    Modal,
    TextInput,
    SafeAreaView,
    StatusBar,
} from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { collection, addDoc, updateDoc, doc, deleteDoc, onSnapshot } from 'firebase/firestore';
import { db } from '@/firebase';
import { Route, RunningBus, Booking } from '@/types/booking';
import { useBooking } from '@/context/BookingContext';

interface AdminPanelProps {
    visible: boolean;
    onClose: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ visible, onClose }) => {
    const [activeTab, setActiveTab] = useState<'routes' | 'buses' | 'bookings'>('routes');
    const [routes, setRoutes] = useState<Route[]>([]);
    const [runningBuses, setRunningBuses] = useState<RunningBus[]>([]);
    const [allBookings, setAllBookings] = useState<Booking[]>([]);
    const [addRouteModal, setAddRouteModal] = useState(false);
    const [addBusModal, setAddBusModal] = useState(false);

    // New route form
    const [newRoute, setNewRoute] = useState({
        routeNumber: '',
        from: '',
        to: '',
        distance: '',
        duration: '',
        price: '',
        via: ''
    });

    // New bus form
    const [newBus, setNewBus] = useState({
        routeId: '',
        routeNumber: '',
        latitude: '',
        longitude: '',
        time: ''
    });

    const { bookings } = useBooking();

    useEffect(() => {
        // Listen to all bookings
        const bookingsQuery = collection(db, 'bookings');
        const unsubscribeBookings = onSnapshot(bookingsQuery, (snapshot) => {
            const bookingsData: Booking[] = [];
            snapshot.forEach((doc) => {
                bookingsData.push({ id: doc.id, ...doc.data() } as Booking);
            });
            setAllBookings(bookingsData);
        });

        // Listen to running buses
        const busesQuery = collection(db, 'runningBuses');
        const unsubscribeBuses = onSnapshot(busesQuery, (snapshot) => {
            const busesData: RunningBus[] = [];
            snapshot.forEach((doc) => {
                busesData.push({ id: doc.id, ...doc.data() } as RunningBus);
            });
            setRunningBuses(busesData);
        });

        return () => {
            unsubscribeBookings();
            unsubscribeBuses();
        };
    }, []);

    const addNewRoute = async () => {
        if (!newRoute.routeNumber || !newRoute.from || !newRoute.to) {
            Alert.alert('Error', 'Please fill required fields');
            return;
        }

        try {
            const routeData: Route = {
                id: `route_${Date.now()}`,
                routeNumber: newRoute.routeNumber,
                from: newRoute.from,
                to: newRoute.to,
                distance: newRoute.distance,
                duration: newRoute.duration,
                price: parseInt(newRoute.price) || 0,
                via: newRoute.via ? newRoute.via.split(',').map(v => v.trim()) : [],
                schedule: []
            };

            await addDoc(collection(db, 'routes'), routeData);
            setAddRouteModal(false);
            setNewRoute({
                routeNumber: '',
                from: '',
                to: '',
                distance: '',
                duration: '',
                price: '',
                via: ''
            });
            Alert.alert('Success', 'Route added successfully');
        } catch (error) {
            console.error('Error adding route:', error);
            Alert.alert('Error', 'Failed to add route');
        }
    };

    const addNewBus = async () => {
        if (!newBus.routeId || !newBus.routeNumber) {
            Alert.alert('Error', 'Please fill required fields');
            return;
        }

        try {
            const busData: RunningBus = {
                id: `bus_${Date.now()}`,
                routeId: newBus.routeId,
                routeNumber: newBus.routeNumber,
                latitude: parseFloat(newBus.latitude) || 6.9271,
                longitude: parseFloat(newBus.longitude) || 79.8612,
                time: newBus.time || new Date().toLocaleTimeString('si-LK', { hour: '2-digit', minute: '2-digit' }),
                lastUpdated: new Date()
            };

            await addDoc(collection(db, 'runningBuses'), busData);
            setAddBusModal(false);
            setNewBus({
                routeId: '',
                routeNumber: '',
                latitude: '',
                longitude: '',
                time: ''
            });
            Alert.alert('Success', 'Bus added successfully');
        } catch (error) {
            console.error('Error adding bus:', error);
            Alert.alert('Error', 'Failed to add bus');
        }
    };

    const deleteBus = async (busId: string) => {
        Alert.alert('Delete Bus', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    try {
                        await deleteDoc(doc(db, 'runningBuses', busId));
                        Alert.alert('Success', 'Bus deleted successfully');
                    } catch (error) {
                        console.error('Error deleting bus:', error);
                        Alert.alert('Error', 'Failed to delete bus');
                    }
                }
            }
        ]);
    };

    const renderRoutesTab = () => (
        <View style={styles.tabContent}>
            <TouchableOpacity style={styles.addButton} onPress={() => setAddRouteModal(true)}>
                <Ionicons name="add" size={24} color="#fff" />
                <Text style={styles.addButtonText}>Add New Route</Text>
            </TouchableOpacity>

            <Text style={styles.sectionTitle}>Available Routes</Text>
            {routes.map((route) => (
                <View key={route.id} style={styles.itemCard}>
                    <View style={styles.itemHeader}>
                        <Text style={styles.routeNumber}>Route {route.routeNumber}</Text>
                        <Text style={styles.routeName}>{route.from} → {route.to}</Text>
                    </View>
                    <Text style={styles.routeDetails}>Distance: {route.distance} • Duration: {route.duration}</Text>
                    <Text style={styles.routePrice}>Rs. {route.price}</Text>
                </View>
            ))}
        </View>
    );

    const renderBusesTab = () => (
        <View style={styles.tabContent}>
            <TouchableOpacity style={styles.addButton} onPress={() => setAddBusModal(true)}>
                <Ionicons name="add" size={24} color="#fff" />
                <Text style={styles.addButtonText}>Add Running Bus</Text>
            </TouchableOpacity>

            <Text style={styles.sectionTitle}>Running Buses</Text>
            {runningBuses.map((bus) => (
                <View key={bus.id} style={styles.itemCard}>
                    <View style={styles.itemHeader}>
                        <Text style={styles.busNumber}>Bus {bus.routeNumber}</Text>
                        <TouchableOpacity onPress={() => deleteBus(bus.id)}>
                            <Ionicons name="trash-outline" size={20} color="#EF4444" />
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.busLocation}>
                        Location: {bus.latitude.toFixed(4)}, {bus.longitude.toFixed(4)}
                    </Text>
                    <Text style={bus.time}>Time: {bus.time}</Text>
                </View>
            ))}
        </View>
    );

    const renderBookingsTab = () => (
        <View style={styles.tabContent}>
            <Text style={styles.sectionTitle}>All Bookings ({allBookings.length})</Text>
            {allBookings.map((booking) => (
                <View key={booking.id} style={styles.itemCard}>
                    <View style={styles.itemHeader}>
                        <Text style={styles.bookingNumber}>{booking.bookingNumber}</Text>
                        <Text style={[
                            styles.statusBadge,
                            booking.status === 'confirmed' ? styles.confirmedStatus : styles.cancelledStatus
                        ]}>
                            {booking.status}
                        </Text>
                    </View>
                    <Text style={styles.bookingRoute}>{booking.routeLabel}</Text>
                    <Text style={styles.bookingDetails}>
                        Passenger: {booking.passenger} • Seat: {booking.seat} • Time: {booking.time}
                    </Text>
                    <Text style={styles.bookingPrice}>Rs. {booking.price}</Text>
                </View>
            ))}
        </View>
    );

    return (
        <Modal visible={visible} animationType="slide">
            <SafeAreaView style={styles.container}>
                <StatusBar barStyle="dark-content" />

                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color="#1F2937" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Admin Panel</Text>
                    <View style={{ width: 24 }} />
                </View>

                {/* Tabs */}
                <View style={styles.tabContainer}>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'routes' && styles.activeTab]}
                        onPress={() => setActiveTab('routes')}
                    >
                        <Text style={[styles.tabText, activeTab === 'routes' && styles.activeTabText]}>
                            Routes
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'buses' && styles.activeTab]}
                        onPress={() => setActiveTab('buses')}
                    >
                        <Text style={[styles.tabText, activeTab === 'buses' && styles.activeTabText]}>
                            Buses
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'bookings' && styles.activeTab]}
                        onPress={() => setActiveTab('bookings')}
                    >
                        <Text style={[styles.tabText, activeTab === 'bookings' && styles.activeTabText]}>
                            Bookings
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Content */}
                <ScrollView style={styles.content}>
                    {activeTab === 'routes' && renderRoutesTab()}
                    {activeTab === 'buses' && renderBusesTab()}
                    {activeTab === 'bookings' && renderBookingsTab()}
                </ScrollView>

                {/* Add Route Modal */}
                <Modal visible={addRouteModal} animationType="slide" transparent>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalContent}>
                            <Text style={styles.modalTitle}>Add New Route</Text>

                            <TextInput
                                placeholder="Route Number"
                                value={newRoute.routeNumber}
                                onChangeText={(text) => setNewRoute({...newRoute, routeNumber: text})}
                                style={styles.input}
                            />
                            <TextInput
                                placeholder="From"
                                value={newRoute.from}
                                onChangeText={(text) => setNewRoute({...newRoute, from: text})}
                                style={styles.input}
                            />
                            <TextInput
                                placeholder="To"
                                value={newRoute.to}
                                onChangeText={(text) => setNewRoute({...newRoute, to: text})}
                                style={styles.input}
                            />
                            <TextInput
                                placeholder="Distance (e.g., 115 km)"
                                value={newRoute.distance}
                                onChangeText={(text) => setNewRoute({...newRoute, distance: text})}
                                style={styles.input}
                            />
                            <TextInput
                                placeholder="Duration (e.g., 3.5 hrs)"
                                value={newRoute.duration}
                                onChangeText={(text) => setNewRoute({...newRoute, duration: text})}
                                style={styles.input}
                            />
                            <TextInput
                                placeholder="Price"
                                value={newRoute.price}
                                onChangeText={(text) => setNewRoute({...newRoute, price: text})}
                                keyboardType="numeric"
                                style={styles.input}
                            />
                            <TextInput
                                placeholder="Via (comma separated)"
                                value={newRoute.via}
                                onChangeText={(text) => setNewRoute({...newRoute, via: text})}
                                style={styles.input}
                            />

                            <View style={styles.modalButtons}>
                                <TouchableOpacity style={styles.cancelButton} onPress={() => setAddRouteModal(false)}>
                                    <Text style={styles.cancelButtonText}>Cancel</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.saveButton} onPress={addNewRoute}>
                                    <Text style={styles.saveButtonText}>Save Route</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </Modal>

                {/* Add Bus Modal */}
                <Modal visible={addBusModal} animationType="slide" transparent>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalContent}>
                            <Text style={styles.modalTitle}>Add Running Bus</Text>

                            <TextInput
                                placeholder="Route ID"
                                value={newBus.routeId}
                                onChangeText={(text) => setNewBus({...newBus, routeId: text})}
                                style={styles.input}
                            />
                            <TextInput
                                placeholder="Route Number"
                                value={newBus.routeNumber}
                                onChangeText={(text) => setNewBus({...newBus, routeNumber: text})}
                                style={styles.input}
                            />
                            <TextInput
                                placeholder="Latitude"
                                value={newBus.latitude}
                                onChangeText={(text) => setNewBus({...newBus, latitude: text})}
                                keyboardType="numeric"
                                style={styles.input}
                            />
                            <TextInput
                                placeholder="Longitude"
                                value={newBus.longitude}
                                onChangeText={(text) => setNewBus({...newBus, longitude: text})}
                                keyboardType="numeric"
                                style={styles.input}
                            />
                            <TextInput
                                placeholder="Time (HH:MM)"
                                value={newBus.time}
                                onChangeText={(text) => setNewBus({...newBus, time: text})}
                                style={styles.input}
                            />

                            <View style={styles.modalButtons}>
                                <TouchableOpacity style={styles.cancelButton} onPress={() => setAddBusModal(false)}>
                                    <Text style={styles.cancelButtonText}>Cancel</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.saveButton} onPress={addNewBus}>
                                    <Text style={styles.saveButtonText}>Add Bus</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </Modal>
            </SafeAreaView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F9FAFB' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    backButton: { padding: 8 },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#1F2937' },
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    tab: { flex: 1, paddingVertical: 16, alignItems: 'center' },
    activeTab: { borderBottomWidth: 2, borderBottomColor: '#2563EB' },
    tabText: { fontSize: 14, color: '#6B7280', fontWeight: '500' },
    activeTabText: { color: '#2563EB', fontWeight: '600' },
    content: { flex: 1 },
    tabContent: { padding: 16 },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#2563EB',
        padding: 16,
        borderRadius: 12,
        marginBottom: 20,
        gap: 8,
    },
    addButtonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#1F2937', marginBottom: 16 },
    itemCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    itemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    routeNumber: { fontSize: 16, fontWeight: 'bold', color: '#2563EB' },
    routeName: { fontSize: 14, fontWeight: '600', color: '#1F2937' },
    routeDetails: { fontSize: 12, color: '#6B7280', marginBottom: 4 },
    routePrice: { fontSize: 14, fontWeight: 'bold', color: '#059669' },
    busNumber: { fontSize: 16, fontWeight: 'bold', color: '#2563EB' },
    busLocation: { fontSize: 12, color: '#6B7280', marginBottom: 4 },
    bookingNumber: { fontSize: 14, fontWeight: 'bold', color: '#2563EB' },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        fontSize: 12,
        fontWeight: '600',
    },
    confirmedStatus: { backgroundColor: '#D1FAE5', color: '#065F46' },
    cancelledStatus: { backgroundColor: '#FEE2E2', color: '#991B1B' },
    bookingRoute: { fontSize: 14, fontWeight: '600', color: '#1F2937', marginBottom: 4 },
    bookingDetails: { fontSize: 12, color: '#6B7280', marginBottom: 4 },
    bookingPrice: { fontSize: 14, fontWeight: 'bold', color: '#059669' },
    modalContainer: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        width: '90%',
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 24,
    },
    modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#1F2937', marginBottom: 20 },
    input: {
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 8,
        padding: 12,
        marginBottom: 12,
        fontSize: 14,
    },
    modalButtons: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 16,
    },
    cancelButton: {
        flex: 1,
        padding: 12,
        alignItems: 'center',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#D1D5DB',
    },
    cancelButtonText: { color: '#6B7280', fontWeight: '600' },
    saveButton: {
        flex: 1,
        padding: 12,
        alignItems: 'center',
        backgroundColor: '#2563EB',
        borderRadius: 8,
    },
    saveButtonText: { color: '#fff', fontWeight: '600' },
});

export default AdminPanel;