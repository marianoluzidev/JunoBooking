// Pinia Store for Employees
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

export interface Employee {
    id: string;
    name: string;
    email: string;
    active: boolean;
    createdAt: Date;
}

export const useEmployeesStore = defineStore('employees', () => {
    const employees = ref<Employee[]>([]);
    const loading = ref(false);
    let unsubscribe: Unsubscribe | null = null;

    // Load active employees
    const loadEmployees = (tenantId: string) => {
        loading.value = true;

        if (unsubscribe) {
            unsubscribe();
        }

        const employeesRef = collection(db, `tenants/${tenantId}/employees`);
        const q = query(employeesRef, where('active', '==', true));

        unsubscribe = onSnapshot(q, (snapshot) => {
            employees.value = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate() || new Date()
            })) as Employee[];
            loading.value = false;
        }, (error) => {
            console.error('Error loading employees:', error);
            loading.value = false;
        });
    };

    // Load all employees (admin)
    const loadAllEmployees = (tenantId: string) => {
        loading.value = true;

        if (unsubscribe) {
            unsubscribe();
        }

        const employeesRef = collection(db, `tenants/${tenantId}/employees`);

        unsubscribe = onSnapshot(employeesRef, (snapshot) => {
            employees.value = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate() || new Date()
            })) as Employee[];
            loading.value = false;
        });
    };

    // Add employee (admin)
    const addEmployee = async (tenantId: string, employee: Omit<Employee, 'id' | 'createdAt'>) => {
        try {
            const employeesRef = collection(db, `tenants/${tenantId}/employees`);
            await addDoc(employeesRef, {
                ...employee,
                createdAt: new Date()
            });
            return { success: true };
        } catch (error: any) {
            console.error('Error adding employee:', error);
            return { success: false, error: error.message };
        }
    };

    // Update employee (admin)
    const updateEmployee = async (tenantId: string, employeeId: string, updates: Partial<Employee>) => {
        try {
            const employeeRef = doc(db, `tenants/${tenantId}/employees/${employeeId}`);
            await updateDoc(employeeRef, updates);
            return { success: true };
        } catch (error: any) {
            console.error('Error updating employee:', error);
            return { success: false, error: error.message };
        }
    };

    // Delete employee (admin)
    const deleteEmployee = async (tenantId: string, employeeId: string) => {
        try {
            const employeeRef = doc(db, `tenants/${tenantId}/employees/${employeeId}`);
            await deleteDoc(employeeRef);
            return { success: true };
        } catch (error: any) {
            console.error('Error deleting employee:', error);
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
        employees,
        loading,
        loadEmployees,
        loadAllEmployees,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        cleanup
    };
});
