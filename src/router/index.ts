// Vue Router Configuration
import { createRouter, createWebHistory } from 'vue-router';
import { useAuth } from '../composables/useAuth';
import { useTenant } from '../composables/useTenant';

const routes = [
    {
        path: '/',
        redirect: '/t/default'
    },
    {
        path: '/t/:tenantSlug',
        name: 'ClientHome',
        component: () => import('../views/ClientHome.vue')
    },
    {
        path: '/t/:tenantSlug/book',
        name: 'BookingFlow',
        component: () => import('../views/BookingFlow.vue')
    },
    {
        path: '/t/:tenantSlug/find-booking',
        name: 'FindBooking',
        component: () => import('../views/FindBooking.vue')
    },
    {
        path: '/t/:tenantSlug/admin/login',
        name: 'AdminLogin',
        component: () => import('../views/AdminLogin.vue')
    },
    {
        path: '/t/:tenantSlug/admin/dashboard',
        name: 'AdminDashboard',
        component: () => import('../views/AdminDashboard.vue'),
        meta: { requiresAuth: true }
    }
];

const router = createRouter({
    history: createWebHistory(),
    routes
});

// Navigation guard for authentication
router.beforeEach((to, from, next) => {
    const { extractTenantSlug } = useTenant();

    // Extract tenant slug on route change
    if (to.params.tenantSlug) {
        extractTenantSlug();
    }

    // Check authentication for protected routes
    if (to.meta.requiresAuth) {
        const { isAuthenticated } = useAuth();

        if (!isAuthenticated.value) {
            next({
                name: 'AdminLogin',
                params: { tenantSlug: to.params.tenantSlug }
            });
            return;
        }
    }

    next();
});

export default router;
