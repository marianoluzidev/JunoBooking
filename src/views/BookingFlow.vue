<template>
  <f7-page>
    <f7-navbar title="Reservar Turno">
      <f7-nav-left>
        <f7-link icon="f7:chevron_left" @click="goBack">Volver</f7-link>
      </f7-nav-left>
    </f7-navbar>
    
    <div class="page-content">
      <!-- Progress Bar -->
      <f7-progressbar :progress="progress" id="booking-progress"></f7-progressbar>
      
      <f7-block-title>{{ currentStepTitle }}</f7-block-title>

      <!-- Step 1: Services Selection -->
      <div v-if="currentStep === 1">
        <f7-list media-list>
          <f7-list-item
            v-for="service in activeServices"
            :key="service.id"
            checkbox
            :checked="isServiceSelected(service.id)"
            @change="toggleService(service)"
            :title="service.name"
            :after="`$${service.price}`"
            :text="service.description"
          >
            <template #footer>
              <span class="badge color-blue">{{ service.duration }} min</span>
            </template>
          </f7-list-item>
        </f7-list>
        
        <f7-block v-if="activeServices.length === 0" class="text-align-center">
          <p>No hay servicios disponibles en este momento.</p>
        </f7-block>
      </div>

      <!-- Step 2: Employee & Date/Time -->
      <div v-if="currentStep === 2">
        <!-- Employee Selection (if more than 1) -->
        <f7-list v-if="employees.length > 1">
          <f7-list-item
            title="Seleccionar Profesional"
            smart-select
            :smart-select-params="{openIn: 'sheet'}"
          >
            <select v-model="selectedEmployeeId" @change="onEmployeeChange">
              <option v-for="emp in employees" :key="emp.id" :value="emp.id">
                {{ emp.name }}
              </option>
            </select>
          </f7-list-item>
        </f7-list>
        
        <f7-block v-else-if="employees.length === 1" class="text-align-center">
          <p>Profesional: <strong>{{ employees[0].name }}</strong></p>
        </f7-block>

        <!-- Date Selection -->
        <f7-list>
          <f7-list-input
            label="Fecha"
            type="date"
            :value="selectedDate"
            @input="onDateChange"
            placeholder="Seleccionar fecha"
            :min="minDate"
            :max="maxDate"
          ></f7-list-input>
        </f7-list>

        <!-- Time Slots -->
        <f7-block-title v-if="selectedDate">Horarios Disponibles</f7-block-title>
        
        <div v-if="loadingSlots" class="text-align-center padding">
          <f7-preloader></f7-preloader>
        </div>

        <div v-else-if="selectedDate && timeSlots.length > 0" class="grid grid-cols-4 gap-2 padding">
          <f7-button
            v-for="slot in timeSlots"
            :key="slot.time"
            :outline="selectedTime !== slot.time"
            :fill="selectedTime === slot.time"
            :disabled="!slot.available"
            @click="selectTime(slot.time)"
            class="margin-bottom-half"
            small
          >
            {{ slot.time }}
          </f7-button>
        </div>

        <f7-block v-else-if="selectedDate && !loadingSlots" class="text-align-center">
          <p>No hay horarios disponibles para esta fecha.</p>
        </f7-block>

        <f7-block>
          <p>Duración total: {{ totalDuration }} min</p>
          <p>Precio total: ${{ totalPrice }}</p>
        </f7-block>
      </div>

      <!-- Step 3: Customer Data -->
      <div v-if="currentStep === 3">
        <f7-list>
          <f7-list-input
            label="Nombre"
            type="text"
            placeholder="Tu nombre"
            :value="customerName"
            @input="customerName = $event.target.value"
            clear-button
          ></f7-list-input>
          
          <f7-list-input
            label="Apellido"
            type="text"
            placeholder="Tu apellido"
            :value="customerSurname"
            @input="customerSurname = $event.target.value"
            clear-button
          ></f7-list-input>
          
          <f7-list-input
            label="Email"
            type="email"
            placeholder="tu@email.com"
            :value="customerEmail"
            @input="customerEmail = $event.target.value"
            clear-button
          ></f7-list-input>
        </f7-list>

        <f7-block>
          <p>Resumen de la reserva:</p>
          <ul>
            <li>Fecha: {{ selectedDate }}</li>
            <li>Hora: {{ selectedTime }}</li>
            <li>Profesional: {{ employees.find(e => e.id === selectedEmployeeId)?.name }}</li>
            <li>Servicios: {{ selectedServices.map(s => s.name).join(', ') }}</li>
            <li>Total: ${{ totalPrice }}</li>
          </ul>
        </f7-block>
      </div>

      <!-- Navigation Buttons -->
      <f7-block>
        <f7-row>
          <f7-col>
            <f7-button v-if="currentStep > 1" outline @click="prevStep">Atrás</f7-button>
          </f7-col>
          <f7-col>
            <f7-button fill @click="nextStep" :disabled="!canProceed">
              {{ currentStep === 3 ? 'Confirmar' : 'Siguiente' }}
            </f7-button>
          </f7-col>
        </f7-row>
      </f7-block>

    </div>
  </f7-page>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useTenant } from '../composables/useTenant';
import { useServicesStore, type Service } from '../stores/services';
import { useEmployeesStore } from '../stores/employees';
import { useBookingsStore } from '../stores/bookings';
import { useAvailability, type TimeSlot } from '../composables/useAvailability';
import { dateTime } from '../utils/dateTime';
import { f7 } from 'framework7-vue';

const router = useRouter();
const { tenantId } = useTenant();
const servicesStore = useServicesStore();
const employeesStore = useEmployeesStore();
const bookingsStore = useBookingsStore();
const availability = useAvailability();

// State
const currentStep = ref(1);
const totalSteps = 3;
const selectedServices = ref<Service[]>([]);
const selectedEmployeeId = ref<string>('');
const selectedDate = ref<string>('');
const selectedTime = ref<string>('');
const timeSlots = ref<TimeSlot[]>([]);
const loadingSlots = ref(false);
const submitting = ref(false);

// Customer Data
const customerName = ref('');
const customerSurname = ref('');
const customerEmail = ref('');

// Computed
const activeServices = computed(() => servicesStore.services.filter(s => s.active));
const employees = computed(() => employeesStore.employees.filter(e => e.active));
const progress = computed(() => (currentStep.value / totalSteps) * 100);

const minDate = computed(() => dateTime.formatDate(new Date()));
const maxDate = computed(() => {
  const date = new Date();
  date.setDate(date.getDate() + 60);
  return dateTime.formatDate(date);
});

const currentStepTitle = computed(() => {
  switch (currentStep.value) {
    case 1: return 'Seleccioná los servicios';
    case 2: return 'Elegí fecha y hora';
    case 3: return 'Tus datos';
    default: return '';
  }
});

const totalDuration = computed(() => selectedServices.value.reduce((acc, s) => acc + s.duration, 0));
const totalPrice = computed(() => selectedServices.value.reduce((acc, s) => acc + s.price, 0));

const canProceed = computed(() => {
  if (currentStep.value === 1) return selectedServices.value.length > 0;
  if (currentStep.value === 2) return selectedDate.value && selectedTime.value && selectedEmployeeId.value;
  if (currentStep.value === 3) return customerName.value && customerSurname.value && customerEmail.value;
  return true;
});

// Methods
const isServiceSelected = (id: string) => selectedServices.value.some(s => s.id === id);

const toggleService = (service: Service) => {
  const index = selectedServices.value.findIndex(s => s.id === service.id);
  if (index === -1) {
    selectedServices.value.push(service);
  } else {
    selectedServices.value.splice(index, 1);
  }
};

const onEmployeeChange = () => {
  selectedTime.value = '';
  loadSlots();
};

const onDateChange = (event: Event) => {
  const value = (event.target as HTMLInputElement).value;
  selectedDate.value = value;
  selectedTime.value = '';
  loadSlots();
};

const selectTime = (time: string) => {
  selectedTime.value = time;
};

const loadSlots = async () => {
  if (!tenantId.value || !selectedDate.value || !selectedEmployeeId.value) return;
  
  loadingSlots.value = true;
  timeSlots.value = await availability.getAvailableSlots(
    tenantId.value,
    selectedDate.value,
    selectedEmployeeId.value,
    totalDuration.value
  );
  loadingSlots.value = false;
};

const nextStep = () => {
  if (currentStep.value < totalSteps) {
    currentStep.value++;
    // Auto-select single employee on step 2
    if (currentStep.value === 2 && employees.value.length === 1) {
      selectedEmployeeId.value = employees.value[0].id;
      loadSlots(); // Load slots immediately if employee is auto-selected
    }
  } else {
    submitBooking();
  }
};

const prevStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--;
  }
};

const goBack = () => {
  if (currentStep.value > 1) {
    prevStep();
  } else {
    router.back();
  }
};

const submitBooking = async () => {
  if (!tenantId.value) return;
  
  submitting.value = true;
  
  const employee = employees.value.find(e => e.id === selectedEmployeeId.value);
  
  const bookingData = {
    date: selectedDate.value,
    startTime: selectedTime.value,
    endTime: dateTime.addMinutes(selectedTime.value, totalDuration.value),
    services: selectedServices.value.map(s => ({
      id: s.id,
      name: s.name,
      duration: s.duration,
      price: s.price
    })),
    employeeId: selectedEmployeeId.value,
    employeeName: employee?.name || 'Unknown',
    totalDuration: totalDuration.value,
    totalPrice: totalPrice.value,
    customerName: customerName.value,
    customerSurname: customerSurname.value,
    customerEmail: customerEmail.value,
    status: 'reservado' as const
  };

  const result = await bookingsStore.createBooking(tenantId.value, bookingData);
  
  submitting.value = false;
  
  if (result.success) {
    f7.dialog.alert('¡Turno reservado con éxito!', 'Confirmación', () => {
      router.push(`/t/${tenantId.value}`);
    });
  } else {
    f7.dialog.alert('Hubo un error al reservar el turno. Por favor intentá nuevamente.', 'Error');
  }
};

onMounted(() => {
  if (tenantId.value) {
    servicesStore.loadServices(tenantId.value);
    employeesStore.loadAllEmployees(tenantId.value);
  }
});
</script>

<style scoped>
.badge {
  margin-left: 8px;
}
.grid {
  display: grid;
}
.grid-cols-4 {
  grid-template-columns: repeat(4, 1fr);
}
.gap-2 {
  gap: 0.5rem;
}
.margin-bottom-half {
  margin-bottom: 0.5rem;
}
</style>
