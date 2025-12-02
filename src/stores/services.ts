// Pinia Store for Services
import { defineStore } from 'pinia';
import { ref } from 'vue';
import {
    collection,
    doc,
    addDoc,
    updateDoc,
    deleteDoc,
    onSnapshot,
    query,
    where,
    type Unsubscribe
} from 'firebase/firestore';
import { db } from '../firebase/config';

export interface Service {
    id: string;
    name: string;
    description: string;
    duration: number; // in minutes
    price: number;
    active: boolean;
    createdAt: Date;
}

export const useServicesStore = defineStore('services', () => {
    const services = ref<Service[]>([]);
    const loading = ref(false);
    let unsubscribe: Unsubscribe | null = null;

    // Load services for a tenant with real-time updates
    const loadServices = (tenantId: string) => {
        loading.value = true;

        // Unsubscribe from previous listener
        if (unsubscribe) {
            unsubscribe();
        }

        const servicesRef = collection(db, `tenants/${tenantId}/services`);
        const q = query(servicesRef, where('active', '==', true));

        unsubscribe = onSnapshot(q, (snapshot) => {
            services.value = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate() || new Date()
            })) as Service[];
            loading.value = false;
        }, (error) => {
            console.error('Error loading services:', error);
            loading.value = false;
        });
    };

    // Load all services (admin)
    const loadAllServices = (tenantId: string) => {
        loading.value = true;

        if (unsubscribe) {
            unsubscribe();
        }

        const servicesRef = collection(db, `tenants/${tenantId}/services`);

        unsubscribe = onSnapshot(servicesRef, (snapshot) => {
            services.value = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate() || new Date()
            })) as Service[];
            loading.value = false;
        });
    };

    // Add new service (admin)
    const addService = async (tenantId: string, service: Omit<Service, 'id' | 'createdAt'>) => {
        try {
            const servicesRef = collection(db, `tenants/${tenantId}/services`);
            await addDoc(servicesRef, {
                ...service,
                createdAt: new Date()
            });
            return { success: true };
        } catch (error: any) {
            console.error('Error adding service:', error);
            return { success: false, error: error.message };
        }
    };

    // Update service (admin)
    const updateService = async (tenantId: string, serviceId: string, updates: Partial<Service>) => {
        try {
            const serviceRef = doc(db, `tenants/${tenantId}/services/${serviceId}`);
            await updateDoc(serviceRef, updates);
            return { success: true };
        } catch (error: any) {
            console.error(' Error updating service:', error);
            return { success: false, error: error.message };
        }
    };

    // Delete service (admin)
    const deleteService = async (tenantId: string, serviceId: string) => {
        try {
            const serviceRef = doc(db, `tenants/${tenantId}/services/${serviceId}`);
            await deleteDoc(serviceRef);
            return { success: true };
        } catch (error: any) {
            console.error('Error deleting service:', error);
            return { success: false, error: error.message };
        }
    };

    // Cleanup
    const cleanup = () => {
        if (unsubscribe) {
            unsubscribe();
            unsubscribe = null;
        }
    };

    return {
        services,
        loading,
        loadServices,
        loadAllServices,
        addService,
        updateService,
        deleteService,
        cleanup
    };
});
