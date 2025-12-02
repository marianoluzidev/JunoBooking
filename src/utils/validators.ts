// Form Validators
export const validators = {
    /**
     * Validate email format
     */
    isValidEmail(email: string): boolean {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },

    /**
     * Validate required field
     */
    isRequired(value: any): boolean {
        if (typeof value === 'string') {
            return value.trim().length > 0;
        }
        return value !== null && value !== undefined;
    },

    /**
     * Validate minimum length
     */
    minLength(value: string, min: number): boolean {
        return value.trim().length >= min;
    },

    /**
     * Validate maximum length
     */
    maxLength(value: string, max: number): boolean {
        return value.trim().length <= max;
    },

    /**
     * Validate time format HH:mm
     */
    isValidTime(time: string): boolean {
        const timeRegex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;
        return timeRegex.test(time);
    },

    /**
     * Validate date format YYYY-MM-DD
     */
    isValidDate(date: string): boolean {
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(date)) return false;

        const d = new Date(date);
        return d instanceof Date && !isNaN(d.getTime());
    },

    /**
     * Validate price (positive number with max 2 decimals)
     */
    isValidPrice(price: number): boolean {
        return price >= 0 && Number.isFinite(price);
    }
};
