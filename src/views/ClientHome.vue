<template>
  <f7-page>
    <f7-navbar :title="tenantName || 'Booking App'"></f7-navbar>
    
    <div class="page-content">
      <!-- Tenant Header with Branding -->
      <div class="tenant-header">
        <div class="tenant-logo-placeholder">
          <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="80" height="80" rx="16" fill="white" fill-opacity="0.2"/>
            <path d="M40 20C28.954 20 20 28.954 20 40C20 51.046 28.954 60 40 60C51.046 60 60 51.046 60 40C60 28.954 51.046 20 40 20ZM40 35C42.761 35 45 37.239 45 40C45 42.761 42.761 45 40 45C37.239 45 35 42.761 35 40C35 37.239 37.239 35 40 35Z" fill="white"/>
          </svg>
        </div>
        <h1 class="tenant-name">{{ tenantName || 'Bienvenido' }}</h1>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-align-center padding">
        <f7-preloader></f7-preloader>
        <p>Cargando servicios...</p>
      </div>

      <!-- Services List -->
      <f7-block-title v-if="!loading && services.length > 0">Nuestros Servicios</f7-block-title>
      <f7-list v-if="!loading && services.length > 0" media-list>
        <f7-list-item
          v-for="service in services"
          :key="service.id"
          :title="service.name"
          :after="`$${service.price}`"
          :text="service.description"
        >
          <template #footer>
            <span class="duration-badge">{{ dateTime.formatDuration(service.duration) }}</span>
          </template>
        </f7-list-item>
      </f7-list>

      <!-- Action Buttons -->
      <f7-block v-if="!loading">
        <f7-button fill large @click="goToBooking">
          Reservar Turno
        </f7-button>
        <f7-button outline large @click="goToFindBooking">
          Buscar mi Reserva
        </f7-button>
      </f7-block>

      <!-- Admin Link -->
      <f7-block class="text-align-center">
        <f7-link @click="goToAdmin">Administrador</f7-link>
      </f7-block>
    </div>
  </f7-page>
</template>

<script lang="ts" setup>
import { onMounted, ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useTenant } from '../composables/useTenant';
import { useServicesStore } from '../stores/services';
import { dateTime } from '../utils/dateTime';

const route = useRoute();
const router = useRouter();
const { tenantId, tenantName, tenantSlug } = useTenant();
const servicesStore = useServicesStore();

const loading = ref(true);
const services = computed(() => servicesStore.services);

import { f7 } from 'framework7-vue';

// ...

const goToBooking = () => {
  console.log('Navigating to booking flow', tenantSlug.value);
  if (tenantSlug.value) {
    router.push(`/t/${tenantSlug.value}/book`);
  } else {
    f7.dialog.alert('Error: No se ha detectado el salón. Por favor recarga la página.');
  }
};

const goToFindBooking = () => {
  console.log('Navigating to find booking', tenantSlug.value);
  if (tenantSlug.value) {
    router.push(`/t/${tenantSlug.value}/find-booking`);
  } else {
    f7.dialog.alert('Error: No se ha detectado el salón. Por favor recarga la página.');
  }
};

const goToAdmin = () => {
  console.log('Navigating to admin', tenantSlug.value);
  if (tenantSlug.value) {
    router.push(`/t/${tenantSlug.value}/admin/login`);
  } else {
    f7.dialog.alert('Error: No se ha detectado el salón. Por favor recarga la página.');
  }
};

onMounted(async () => {
  if (tenantId.value) {
    servicesStore.loadServices(tenantId.value);
    loading.value = false;
  } else {
    // Wait for tenant to load
    setTimeout(() => {
      if (tenantId.value) {
        servicesStore.loadServices(tenantId.value);
      }
      loading.value = false;
    }, 1000);
  }
});
</script>

<style scoped>
.tenant-header {
  text-align: center;
  padding: 2rem 1rem;
  background: linear-gradient(135deg, var(--tenant-primary-color, #007aff), var(--tenant-primary-dark, #0051d5));
  color: white;
  margin-bottom: 1rem;
}

.tenant-logo-placeholder {
  margin-bottom: 1rem;
  display: flex;
  justify-content: center;
  align-items: center;
}

.tenant-name {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  color: white;
}

.duration-badge {
  background: var(--tenant-secondary-color, #5856d6);
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 16px;
  font-size: 0.75rem;
  display: inline-block;
  margin-top: 0.5rem;
}
</style>
