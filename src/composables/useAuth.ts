// Authentication Composable
import { ref, computed } from 'vue';
import {
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    type User
} from 'firebase/auth';
import { auth } from '../firebase/config';

const currentUser = ref<User | null>(null);
const loading = ref(true);

export function useAuth() {
    // Initialize auth state listener
    const initAuth = () => {
        onAuthStateChanged(auth, (user) => {
            currentUser.value = user;
            loading.value = false;
        });
    };

    // Login with email and password
    const login = async (email: string, password: string) => {
        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            currentUser.value = userCredential.user;
            return { success: true };
        } catch (error: any) {
            console.error('Login error:', error);
            return {
                success: false,
                error: error.message || 'Login failed'
            };
        }
    };

    // Logout
    const logout = async () => {
        try {
            await signOut(auth);
            currentUser.value = null;
            return { success: true };
        } catch (error: any) {
            console.error('Logout error:', error);
            return {
                success: false,
                error: error.message || 'Logout failed'
            };
        }
    };

    // Computed properties
    const isAuthenticated = computed(() => currentUser.value !== null);
    const userEmail = computed(() => currentUser.value?.email || '');

    return {
        currentUser,
        loading,
        isAuthenticated,
        userEmail,
        initAuth,
        login,
        logout
    };
}
