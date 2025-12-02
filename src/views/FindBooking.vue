<template>
  <f7-page>
    <f7-navbar title="Buscar Reserva">
      <f7-nav-left>
        <f7-link icon="f7:chevron_left" @click="router.back()">Volver</f7-link>
      </f7-nav-left>
    </f7-navbar>
    
    <div class="page-content">
      <f7-block-title>Buscar por Email</f7-block-title>
      
      <f7-list>
        <f7-list-input
          label="Email"
          type="email"
          placeholder="tu@email.com"
          :value="searchEmail"
          @input="searchEmail = ($event.target as HTMLInputElement).value"
          clear-button
        ></f7-list-input>
      </f7-list>

      <f7-block>
        <f7-button fill large :disabled="loading" @click="handleSearch">
          {{ loading ? 'Buscando...' : 'Buscar Reservas' }}
        </f7-button>
      </f7-block>

      <!-- Results -->
      <div v-if="bookings.length > 0">
        <f7-block-title>Tus Reservas</f7-block-title>
        <f7-list>
          <f7-list-item
            v-for="booking in bookings"
            :key="booking.id"
            :title="`${booking.date} - ${booking.startTime}`"
            :text="`${booking.services.map(s => s.name).join(', ')}`"
          >
            <template #after>
              <f7-button small outline @click="cancelBooking(booking.id)">
                Cancelar
              </f7-button>
            </template>
          </f7-list-item>
        </f7-list>
      </div>

      <f7-block v-else-if="searched">
        <p class="text-color-gray">No se encontraron reservas</p>
      </f7-block>
    </div>
  </f7-page>
</template>

<script lang="ts" setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useTenant } from '../composables/useTenant';
import { useBookingsStore, type Booking } from '../stores/bookings';
import { f7 } from 'framework7-vue';

const router = useRouter();
const { tenantId } = useTenant();
const bookingsStore = useBookingsStore();

const searchEmail = ref('');
const loading = ref(false);
const searched = ref(false);
const bookings = ref<Booking[]>([]);

const handleSearch = async () => {
  if (!searchEmail.value || !tenantId.value) return;

  loading.value = true;
  searched.value = false;

  bookings.value = await bookingsStore.findByEmail(tenantId.value, searchEmail.value);
  
  loading.value = false;
  searched.value = true;
};

const cancelBooking = async (bookingId: string) => {
  if (!tenantId.value) return;

  f7.dialog.confirm('¿Estás seguro de cancelar esta reserva?', async () => {
    await bookingsStore.cancelBooking(tenantId.value!, bookingId);
    f7.dialog.alert('Reserva cancelada');
    // Refresh bookings
    handleSearch();
  });
};
</script>
