// Availability Calculation Composable
import { ref } from 'vue';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import { dateTime } from '../utils/dateTime';

export interface TimeSlot {
    time: string;
    available: boolean;
    disabled?: boolean;
}

export interface Settings {
    openTime: string;
    closeTime: string;
    closedDays: number[]; // 0=Sunday, 6=Saturday
    slotInterval: number; // minutes
}

export function useAvailability() {
    const loading = ref(false);

    // Get tenant settings
    const getSettings = async (tenantId: string): Promise<Settings | null> => {
        try {
            const settingsRef = doc(db, `tenants/${tenantId}/settings/schedule`);
            const snapshot = await getDoc(settingsRef);

            if (snapshot.exists()) {
                const data = snapshot.data();
                return {
                    openTime: data.openTime || '09:00',
                    closeTime: data.closeTime || '18:00',
                    closedDays: data.closedDays || [0], // Sunday by default
                    slotInterval: data.slotInterval || 15
                };
            }

            // Default settings
            return {
                openTime: '09:00',
                closeTime: '18:00',
                closedDays: [0],
                slotInterval: 15
            };
        } catch (error) {
            console.error('Error getting settings:', error);
            return null;
        }
    };

    // Check if a date is closed
    const isDateClosed = (date: string, closedDays: number[]): boolean => {
        const dayOfWeek = dateTime.getDayOfWeek(date);
        return closedDays.includes(dayOfWeek);
    };

    // Get bookings for a specific date and employee
    const getBookings = async (
        tenantId: string,
        date: string,
        employeeId: string
    ): Promise<any[]> => {
        try {
            const bookingsRef = collection(db, `tenants/${tenantId}/bookings`);
            const q = query(
                bookingsRef,
                where('date', '==', date),
                where('employeeId', '==', employeeId),
                where('status', 'in', ['reservado', 'completado'])
            );

            const snapshot = await getDocs(q);
            return snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
        } catch (error) {
            console.error('Error getting bookings:', error);
            return [];
        }
    };

    // Check if a time slot conflicts with existing bookings
    const hasConflict = (
        slotTime: string,
        duration: number,
        bookings: any[]
    ): boolean => {
        const slotStart = slotTime;
        const slotEnd = dateTime.addMinutes(slotTime, duration);

        for (const booking of bookings) {
            const bookingStart = booking.startTime;
            const bookingEnd = booking.endTime;

            // Check for any overlap
            if (
                (slotStart >= bookingStart && slotStart < bookingEnd) ||
                (slotEnd > bookingStart && slotEnd <= bookingEnd) ||
                (slotStart <= bookingStart && slotEnd >= bookingEnd)
            ) {
                return true;
            }
        }

        return false;
    };

    // Generate available time slots for a date, employee, and total duration
    const getAvailableSlots = async (
        tenantId: string,
        date: string,
        employeeId: string,
        totalDuration: number
    ): Promise<TimeSlot[]> => {
        loading.value = true;

        try {
            // Get settings
            const settings = await getSettings(tenantId);
            if (!settings) {
                loading.value = false;
                return [];
            }

            // Check if date is within 60 days limit
            if (!dateTime.isWithinDays(date, 60)) {
                loading.value = false;
                return [];
            }

            // Check if date is closed
            if (isDateClosed(date, settings.closedDays)) {
                loading.value = false;
                return [];
            }

            // Get existing bookings
            const bookings = await getBookings(tenantId, date, employeeId);

            // Generate all possible slots
            const allSlots = dateTime.getTimeSlots(
                settings.openTime,
                settings.closeTime,
                settings.slotInterval
            );

            // Filter slots based on availability
            const timeSlots: TimeSlot[] = allSlots.map(time => {
                const endTime = dateTime.addMinutes(time, totalDuration);

                // Check if slot extends beyond closing time
                if (endTime > settings.closeTime) {
                    return { time, available: false, disabled: true };
                }

                // Check for conflicts with existing bookings
                const conflict = hasConflict(time, totalDuration, bookings);

                return {
                    time,
                    available: !conflict,
                    disabled: conflict
                };
            });

            loading.value = false;
            return timeSlots;
        } catch (error) {
            console.error('Error getting available slots:', error);
            loading.value = false;
            return [];
        }
    };

    // Check if a specific slot is available
    const checkSlotAvailability = async (
        tenantId: string,
        date: string,
        startTime: string,
        duration: number,
        employeeId: string
    ): Promise<boolean> => {
        try {
            const bookings = await getBookings(tenantId, date, employeeId);
            return !hasConflict(startTime, duration, bookings);
        } catch (error) {
            console.error('Error checking slot availability:', error);
            return false;
        }
    };

    return {
        loading,
        getSettings,
        isDateClosed,
        getAvailableSlots,
        checkSlotAvailability
    };
}
