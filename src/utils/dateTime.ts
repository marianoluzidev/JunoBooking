// Date and Time Utility Functions
export const dateTime = {
    /**
     * Format date to YYYY-MM-DD
     */
    formatDate(date: Date): string {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    },

    /**
     * Format time to HH:mm
     */
    formatTime(date: Date): string {
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${hours}:${minutes}`;
    },

    /**
     * Add minutes to a time string
     */
    addMinutes(time: string, minutes: number): string {
        const [hours, mins] = time.split(':').map(Number);
        const totalMinutes = hours * 60 + mins + minutes;
        const newHours = Math.floor(totalMinutes / 60) % 24;
        const newMinutes = totalMinutes % 60;
        return `${String(newHours).padStart(2, '0')}:${String(newMinutes).padStart(2, '0')}`;
    },

    /**
     * Generate time slots at specified intervals
     */
    getTimeSlots(startTime: string, endTime: string, interval: number = 15): string[] {
        const slots: string[] = [];
        let current = startTime;

        while (current < endTime) {
            slots.push(current);
            current = this.addMinutes(current, interval);
        }

        return slots;
    },

    /**
     * Check if a time is within a range
     */
    isTimeInRange(time: string, start: string, end: string): boolean {
        return time >= start && time < end;
    },

    /**
     * Parse date string to Date object
     */
    parseDate(dateStr: string): Date {
        return new Date(dateStr);
    },

    /**
     * Get today's date as YYYY-MM-DD
     */
    getToday(): string {
        return this.formatDate(new Date());
    },

    /**
     * Get date N days from now
     */
    addDays(date: string, days: number): string {
        const d = new Date(date);
        d.setDate(d.getDate() + days);
        return this.formatDate(d);
    },

    /**
     * Get day of week (0 = Sunday, 6 = Saturday)
     */
    getDayOfWeek(date: string): number {
        return new Date(date).getDay();
    },

    /**
     * Check if a date is within N days from today
     */
    isWithinDays(date: string, days: number): boolean {
        const target = new Date(date);
        const today = new Date();
        const maxDate = new Date();
        maxDate.setDate(today.getDate() + days);

        return target >= today && target <= maxDate;
    },

    /**
     * Format duration in minutes to human readable
     */
    formatDuration(minutes: number): string {
        if (minutes < 60) {
            return `${minutes} min`;
        }
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
    }
};
