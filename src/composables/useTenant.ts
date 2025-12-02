// Tenant Detection and Management Composable
import { ref, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

const currentTenant = ref<any>(null);
const tenantSlug = ref<string | null>(null);
const brandingLoaded = ref(false);

export function useTenant() {
    const route = useRoute();

    // Extract tenant slug from route
    const extractTenantSlug = () => {
        const slug = route.params.tenantSlug as string;
        if (slug && slug !== tenantSlug.value) {
            tenantSlug.value = slug;
            loadTenant(slug);
        }
    };

    // Watch for route changes
    watch(() => route.params.tenantSlug, (newSlug) => {
        if (newSlug && typeof newSlug === 'string' && newSlug !== tenantSlug.value) {
            tenantSlug.value = newSlug;
            loadTenant(newSlug);
        }
    }, { immediate: true });

    // Load tenant data from Firestore
    const loadTenant = async (slug: string) => {
        try {
            // In a real app, you'd query by slug field
            // For now, assuming tenantId === slug
            const tenantRef = doc(db, 'tenants', slug);
            const tenantSnap = await getDoc(tenantRef);

            if (tenantSnap.exists()) {
                currentTenant.value = {
                    id: tenantSnap.id,
                    ...tenantSnap.data()
                };
                await loadBranding(slug);
            } else {
                console.error('Tenant not found:', slug);
                currentTenant.value = null;
            }
        } catch (error) {
            console.error('Error loading tenant:', error);
            currentTenant.value = null;
        }
    };

    // Load tenant-specific branding
    const loadBranding = async (slug: string) => {
        try {
            // Check if custom branding exists, fallback to default
            const brandingPath = `/branding/${slug}/styles.css`;
            const defaultPath = '/branding/default/styles.css';

            // Try to load custom branding
            const response = await fetch(brandingPath);
            const cssPath = response.ok ? brandingPath : defaultPath;

            // Remove existing branding link if any
            const existingLink = document.getElementById('tenant-branding');
            if (existingLink) {
                existingLink.remove();
            }

            // Add new branding stylesheet
            const link = document.createElement('link');
            link.id = 'tenant-branding';
            link.rel = 'stylesheet';
            link.href = cssPath;
            document.head.appendChild(link);

            // Load manifest
            await loadManifest(slug);

            brandingLoaded.value = true;
        } catch (error) {
            console.error('Error loading branding:', error);
            brandingLoaded.value = false;
        }
    };

    // Load PWA manifest
    const loadManifest = async (slug: string) => {
        try {
            const manifestPath = `/branding/${slug}/manifest.webmanifest`;
            const defaultManifest = '/branding/default/manifest.webmanifest';

            const response = await fetch(manifestPath);
            const finalPath = response.ok ? manifestPath : defaultManifest;

            // Remove existing manifest
            const existingManifest = document.querySelector('link[rel="manifest"]');
            if (existingManifest) {
                existingManifest.remove();
            }

            // Add new manifest
            const link = document.createElement('link');
            link.rel = 'manifest';
            link.href = finalPath;
            document.head.appendChild(link);
        } catch (error) {
            console.error('Error loading manifest:', error);
        }
    };

    // Computed properties
    const tenantId = computed(() => currentTenant.value?.id || null);
    const tenantName = computed(() => currentTenant.value?.name || '');
    const isLoaded = computed(() => currentTenant.value !== null && brandingLoaded.value);

    return {
        currentTenant,
        tenantSlug,
        tenantId,
        tenantName,
        isLoaded,
        extractTenantSlug,
        loadTenant,
        loadBranding
    };
}
