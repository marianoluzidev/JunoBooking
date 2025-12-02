// Pinia Store for Bookings
import { defineStore } from 'pinia';
import { ref } from 'vue';
import {
    collection,
    doc,
    addDoc,
    updateDoc,
    onSnapshot,
    query,
    where,
    type Unsubscribe,
    getDocs
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { dateTime } from '../utils/dateTime';

export type BookingStatus = 'reservado' | 'completado' | 'cancelado' | 'no_asistio';

export interface Booking {
    id: string;
    date: string; // YYYY-MM-DD
    startTime: string; // HH:mm
    endTime: string; // HH:mm
    services: {
        id: string;
        name: string;
        duration: number;
        price: number;
    }[];
    employeeId: string;
    employeeName: string;
    totalDuration: number;
    totalPrice: number;
    customerName: string;
    customerSurname: string;
    customerEmail: string;
    status: BookingStatus;
    createdAt: Date;
    updatedAt: Date;
}

export const useBookingsStore = defineStore('bookings', () => {
    const bookings = ref<Booking[]>([]);
    const loading = ref(false);
    let unsubscribe: Unsubscribe | null = null;

    // Load bookings for a date
    const loadBookingsByDate = (tenantId: string, date: string) => {
        loading.value = true;

        if (unsubscribe) {
            unsubscribe();
        }

        const bookingsRef = collection(db, `tenants/${tenantId}/bookings`);
        const q = query(bookingsRef, where('date', '==', date));

        unsubscribe = onSnapshot(q, (snapshot) => {
            bookings.value = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate() || new Date(),
                updatedAt: doc.data().updatedAt?.toDate() || new Date()
            })) as Booking[];
            loading.value = false;
        });
    };

    // Load all bookings
    const loadAllBookings = (tenantId: string) => {
        loading.value = true;

        if (unsubscribe) {
            unsubscribe();
        }

        const bookingsRef = collection(db, `tenants/${tenantId}/bookings`);

        unsubscribe = onSnapshot(bookingsRef, (snapshot) => {
            bookings.value = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate() || new Date(),
                updatedAt: doc.data().updatedAt?.toDate() || new Date()
            })) as Booking[];
            loading.value = false;
        });
    };

    // Find bookings by email
    const findByEmail = async (tenantId: string, email: string): Promise<Booking[]> => {
        try {
            const bookingsRef = collection(db, `tenants/${tenantId}/bookings`);
            const q = query(
                bookingsRef,
                where('customerEmail', '==', email),
                where('date', '>=', dateTime.getToday())
            );

            const snapshot = await getDocs(q);
            return snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate() || new Date(),
                updatedAt: doc.data().updatedAt?.toDate() || new Date()
            })) as Booking[];
        } catch (error) {
            console.error('Error finding bookings:', error);
            return [];
        }
    };

    // Create booking
    const createBooking = async (
        tenantId: string,
        bookingData: Omit<Booking, 'id' | 'createdAt' | 'updatedAt'>
    ) => {
        try {
            const bookingsRef = collection(db, `tenants/${tenantId}/bookings`);
            const now = new Date();

            await addDoc(bookingsRef, {
                ...bookingData,
                createdAt: now,
                updatedAt: now
            });

            return { success: true };
        } catch (error: any) {
            console.error('Error creating booking:', error);
            return { success: false, error: error.message };
        }
    };

    // Update booking status
    const updateStatus = async (
        tenantId: string,
        bookingId: string,
        status: BookingStatus
    ) => {
        try {
            const bookingRef = doc(db, `tenants/${tenantId}/bookings/${bookingId}`);
            await updateDoc(bookingRef, {
                status,
                updatedAt: new Date()
            });
            return { success: true };
        } catch (error: any) {
            console.error('Error updating booking:', error);
            return { success: false, error: error.message };
        }
    };

    // Cancel booking
    const cancelBooking = async (tenantId: string, bookingId: string) => {
        return updateStatus(tenantId, bookingId, 'cancelado');
    };

    // Cleanup
    const cleanup = () => {
        if (unsubscribe) {
            unsubscribe();
            unsubscribe = null;
        }
    };

    return {
        bookings,
        loading,
        loadBookingsByDate,
        loadAllBookings,
        findByEmail,
        createBooking,
        updateStatus,
        cancelBooking,
        cleanup
    };
});
