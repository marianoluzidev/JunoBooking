<template>
  <f7-page>
    <f7-navbar title="Panel de Administración">
      <f7-nav-right>
        <f7-link @click="handleLogout">Salir</f7-link>
      </f7-nav-right>
    </f7-navbar>

    <f7-toolbar tabbar bottom>
      <f7-link tab-link="#tab-bookings" tab-link-active>Reservas</f7-link>
      <f7-link tab-link="#tab-services">Servicios</f7-link>
      <f7-link tab-link="#tab-employees">Empleados</f7-link>
      <f7-link tab-link="#tab-settings">Configuración</f7-link>
    </f7-toolbar>

    <f7-tabs>
      <!-- Bookings Tab -->
      <f7-tab id="tab-bookings" class="page-content" tab-active>
        <f7-block-title>Reservas</f7-block-title>
        
        <f7-list>
          <f7-list-input
            label="Fecha"
            type="date"
            :value="selectedDate"
            @input="onDateChange"
          ></f7-list-input>
        </f7-list>

        <f7-block v-if="bookings.length === 0" class="text-align-center">
          <p>No hay reservas para esta fecha.</p>
        </f7-block>

        <f7-list media-list v-else>
          <f7-list-item
            v-for="booking in bookings"
            :key="booking.id"
            :title="`${booking.startTime} - ${booking.customerName} ${booking.customerSurname}`"
            :subtitle="booking.services.map(s => s.name).join(', ')"
            :text="`Prof: ${booking.employeeName}`"
            swipeout
          >
            <template #after>
              <f7-badge :color="getStatusColor(booking.status)">
                {{ getStatusLabel(booking.status) }}
              </f7-badge>
            </template>
            
            <f7-swipeout-actions right>
              <f7-swipeout-button 
                color="green" 
                @click="updateBookingStatus(booking, 'completado')"
                v-if="booking.status === 'reservado'"
              >
                Completar
              </f7-swipeout-button>
              <f7-swipeout-button 
                color="red" 
                @click="updateBookingStatus(booking, 'cancelado')"
                v-if="booking.status === 'reservado'"
              >
                Cancelar
              </f7-swipeout-button>
            </f7-swipeout-actions>
          </f7-list-item>
        </f7-list>
      </f7-tab>

      <!-- Services Tab -->
      <f7-tab id="tab-services" class="page-content">
        <f7-block-title>Gestión de Servicios</f7-block-title>
        <f7-block>
          <f7-button fill @click="openAddService">Agregar Servicio</f7-button>
        </f7-block>

        <f7-list v-if="services.length > 0" media-list>
          <f7-list-item
            v-for="service in services"
            :key="service.id"
            :title="service.name"
            :subtitle="`$${service.price} - ${service.duration} min`"
            :text="service.description"
            swipeout
            link="#"
            @click="openEditService(service)"
          >
            <template #after>
              <f7-badge :color="service.active ? 'green' : 'gray'">
                {{ service.active ? 'Activo' : 'Inactivo' }}
              </f7-badge>
            </template>

            <f7-swipeout-actions right>
              <f7-swipeout-button color="orange" close-swipeout @click.stop="openEditService(service)">Editar</f7-swipeout-button>
              <f7-swipeout-button color="red" close-swipeout @click.stop="deleteService(service)">Eliminar</f7-swipeout-button>
            </f7-swipeout-actions>
          </f7-list-item>
        </f7-list>
        
        <f7-block v-else class="text-align-center">
          <p>No hay servicios registrados.</p>
        </f7-block>
      </f7-tab>

      <!-- Employees Tab -->
      <f7-tab id="tab-employees" class="page-content">
        <f7-block-title>Gestión de Empleados</f7-block-title>
        <f7-block>
          <f7-button fill @click="openAddEmployee">Agregar Empleado</f7-button>
        </f7-block>

        <f7-list v-if="employees.length > 0" media-list>
          <f7-list-item
            v-for="employee in employees"
            :key="employee.id"
            :title="employee.name"
            :subtitle="employee.email"
            swipeout
            link="#"
            @click="openEditEmployee(employee)"
          >
            <template #after>
              <f7-badge :color="employee.active ? 'green' : 'gray'">
                {{ employee.active ? 'Activo' : 'Inactivo' }}
              </f7-badge>
            </template>

            <f7-swipeout-actions right>
              <f7-swipeout-button color="orange" close-swipeout @click.stop="openEditEmployee(employee)">Editar</f7-swipeout-button>
              <f7-swipeout-button color="red" close-swipeout @click.stop="deleteEmployee(employee)">Eliminar</f7-swipeout-button>
            </f7-swipeout-actions>
          </f7-list-item>
        </f7-list>
        
        <f7-block v-else class="text-align-center">
          <p>No hay empleados registrados.</p>
        </f7-block>
      </f7-tab>

      <!-- Settings Tab -->
      <f7-tab id="tab-settings" class="page-content">
        <f7-block-title>Configuración del Salón</f7-block-title>
        
        <f7-list>
          <f7-list-input
            label="Hora de Apertura"
            type="time"
            :value="settingsForm.openTime"
            @input="settingsForm.openTime = $event.target.value"
          ></f7-list-input>

          <f7-list-input
            label="Hora de Cierre"
            type="time"
            :value="settingsForm.closeTime"
            @input="settingsForm.closeTime = $event.target.value"
          ></f7-list-input>

          <f7-list-input
            label="Intervalo de Turnos (minutos)"
            type="number"
            :value="settingsForm.slotInterval"
            @input="settingsForm.slotInterval = Number($event.target.value)"
          ></f7-list-input>
        </f7-list>

        <f7-block-title>Días Cerrados</f7-block-title>
        <f7-list>
          <f7-list-item
            v-for="day in daysOfWeek"
            :key="day.value"
            :title="day.label"
            checkbox
            :checked="settingsForm.closedDays.includes(day.value)"
            @change="toggleClosedDay(day.value)"
          ></f7-list-item>
        </f7-list>

        <f7-block>
          <f7-button fill large @click="saveSettings">Guardar Configuración</f7-button>
        </f7-block>
      </f7-tab>
    </f7-tabs>

    <!-- Add/Edit Service Sheet -->
    <f7-sheet
      :opened="showAddService"
      @sheet:closed="showAddService = false"
      style="height: auto; --f7-sheet-bg-color: #fff;"
      push
    >
      <f7-toolbar>
        <div class="left"></div>
        <div class="right">
          <f7-link sheet-close>Cerrar</f7-link>
        </div>
      </f7-toolbar>
      <f7-page-content>
        <f7-block-title>{{ editingService ? 'Editar Servicio' : 'Nuevo Servicio' }}</f7-block-title>
        <f7-list no-hairlines-md>
          <f7-list-input
            label="Nombre"
            type="text"
            placeholder="Ej: Corte de Pelo"
            :value="serviceForm.name"
            @input="serviceForm.name = $event.target.value"
            clear-button
          ></f7-list-input>

          <f7-list-input
            label="Descripción"
            type="textarea"
            placeholder="Descripción breve"
            :value="serviceForm.description"
            @input="serviceForm.description = $event.target.value"
            clear-button
          ></f7-list-input>

          <f7-list-input
            label="Precio ($)"
            type="number"
            placeholder="0"
            :value="serviceForm.price"
            @input="serviceForm.price = Number($event.target.value)"
          ></f7-list-input>

          <f7-list-input
            label="Duración (minutos)"
            type="number"
            placeholder="30"
            :value="serviceForm.duration"
            @input="serviceForm.duration = Number($event.target.value)"
          ></f7-list-input>
          
          <f7-list-item>
            <span>Activo</span>
            <f7-toggle 
              :checked="serviceForm.active" 
              @change="serviceForm.active = $event.target.checked"
            ></f7-toggle>
          </f7-list-item>
        </f7-list>
        
        <f7-block>
          <f7-button fill large @click="saveService">Guardar</f7-button>
        </f7-block>
      </f7-page-content>
    </f7-sheet>

    <!-- Add/Edit Employee Sheet -->
    <f7-sheet
      :opened="showAddEmployee"
      @sheet:closed="showAddEmployee = false"
      style="height: auto; --f7-sheet-bg-color: #fff;"
      push
    >
      <f7-toolbar>
        <div class="left"></div>
        <div class="right">
          <f7-link sheet-close>Cerrar</f7-link>
        </div>
      </f7-toolbar>
      <f7-page-content>
        <f7-block-title>{{ editingEmployee ? 'Editar Empleado' : 'Nuevo Empleado' }}</f7-block-title>
        <f7-list no-hairlines-md>
          <f7-list-input
            label="Nombre"
            type="text"
            placeholder="Ej: María García"
            :value="employeeForm.name"
            @input="employeeForm.name = $event.target.value"
            clear-button
          ></f7-list-input>

          <f7-list-input
            label="Email"
            type="email"
            placeholder="maria@salon.com"
            :value="employeeForm.email"
            @input="employeeForm.email = $event.target.value"
            clear-button
          ></f7-list-input>
          
          <f7-list-item>
            <span>Activo</span>
            <f7-toggle 
              :checked="employeeForm.active" 
              @change="employeeForm.active = $event.target.checked"
            ></f7-toggle>
          </f7-list-item>
        </f7-list>
        
        <f7-block>
          <f7-button fill large @click="saveEmployee">Guardar</f7-button>
        </f7-block>
      </f7-page-content>
    </f7-sheet>
  </f7-page>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useTenant } from '../composables/useTenant';
import { useAuth } from '../composables/useAuth';
import { useServicesStore, type Service } from '../stores/services';
import { useEmployeesStore, type Employee } from '../stores/employees';
import { useBookingsStore, type Booking } from '../stores/bookings';
import { useAvailability, type Settings } from '../composables/useAvailability';
import { dateTime } from '../utils/dateTime';
import { f7 } from 'framework7-vue';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

const router = useRouter();
const { tenantId } = useTenant();
const { logout } = useAuth();
const servicesStore = useServicesStore();
const employeesStore = useEmployeesStore();
const bookingsStore = useBookingsStore();
const availability = useAvailability();

const showAddService = ref(false);
const showAddEmployee = ref(false);
const selectedDate = ref(dateTime.getToday());

// Service Form State
const editingService = ref<Service | null>(null);
const serviceForm = ref({
  name: '',
  description: '',
  price: 0,
  duration: 30,
  active: true
});

// Employee Form State
const editingEmployee = ref<Employee | null>(null);
const employeeForm = ref({
  name: '',
  email: '',
  active: true
});

// Settings Form State
const settingsForm = ref({
  openTime: '09:00',
  closeTime: '18:00',
  slotInterval: 15,
  closedDays: [0] as number[]
});

const daysOfWeek = [
  { value: 0, label: 'Domingo' },
  { value: 1, label: 'Lunes' },
  { value: 2, label: 'Martes' },
  { value: 3, label: 'Miércoles' },
  { value: 4, label: 'Jueves' },
  { value: 5, label: 'Viernes' },
  { value: 6, label: 'Sábado' }
];

const services = computed(() => servicesStore.services);
const employees = computed(() => employeesStore.employees);
const bookings = computed(() => bookingsStore.bookings);

const handleLogout = async () => {
  await logout();
  f7.dialog.alert('Sesión cerrada', () => {
    router.push('/');
  });
};

// Bookings Logic
const loadBookings = () => {
  if (tenantId.value && selectedDate.value) {
    bookingsStore.loadBookingsByDate(tenantId.value, selectedDate.value);
  }
};

const onDateChange = (event: Event) => {
  const value = (event.target as HTMLInputElement).value;
  selectedDate.value = value;
  loadBookings();
};

const updateBookingStatus = async (booking: Booking, status: 'completado' | 'cancelado') => {
  if (!tenantId.value) return;
  
  const confirmMessage = status === 'cancelado' 
    ? '¿Estás seguro de que querés cancelar este turno?' 
    : '¿Marcar turno como completado?';

  f7.dialog.confirm(confirmMessage, async () => {
    const result = await bookingsStore.updateStatus(tenantId.value!, booking.id, status);
    if (result.success) {
      f7.toast.create({
        text: 'Estado actualizado',
        closeTimeout: 2000,
        position: 'center',
      }).open();
    } else {
      f7.dialog.alert('Error al actualizar el estado');
    }
  });
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'reservado': return 'blue';
    case 'completado': return 'green';
    case 'cancelado': return 'red';
    case 'no_asistio': return 'orange';
    default: return 'gray';
  }
};

const getStatusLabel = (status: string) => {
   switch (status) {
    case 'reservado': return 'Reservado';
    case 'completado': return 'Completado';
    case 'cancelado': return 'Cancelado';
    case 'no_asistio': return 'No Asistió';
    default: return status;
  }
};

// Services Logic
const openAddService = () => {
  editingService.value = null;
  serviceForm.value = {
    name: '',
    description: '',
    price: 0,
    duration: 30,
    active: true
  };
  showAddService.value = true;
};

const openEditService = (service: Service) => {
  console.log('Opening edit service:', service);
  editingService.value = service;
  serviceForm.value = {
    name: service.name,
    description: service.description,
    price: service.price,
    duration: service.duration,
    active: service.active
  };
  showAddService.value = true;
};

const saveService = async () => {
  console.log('Saving service:', serviceForm.value);
  if (!tenantId.value) return;

  if (!serviceForm.value.name || serviceForm.value.price <= 0 || serviceForm.value.duration <= 0) {
    f7.dialog.alert('Por favor completá todos los campos obligatorios.');
    return;
  }

  let result;
  if (editingService.value) {
    console.log('Updating service:', editingService.value.id);
    result = await servicesStore.updateService(tenantId.value, editingService.value.id, serviceForm.value);
  } else {
    console.log('Adding new service');
    result = await servicesStore.addService(tenantId.value, serviceForm.value);
  }

  if (result.success) {
    showAddService.value = false;
    f7.toast.create({
      text: editingService.value ? 'Servicio actualizado' : 'Servicio creado',
      closeTimeout: 2000,
      position: 'center',
    }).open();
  } else {
    console.error('Error saving service:', result.error);
    f7.dialog.alert('Error al guardar el servicio');
  }
};

const deleteService = (service: Service) => {
  console.log('Deleting service:', service);
  if (!tenantId.value) return;
  
  f7.dialog.confirm(`¿Eliminar servicio "${service.name}"?`, async () => {
    const result = await servicesStore.deleteService(tenantId.value!, service.id);
    if (result.success) {
      f7.toast.create({ text: 'Servicio eliminado', closeTimeout: 2000, position: 'center' }).open();
    } else {
      console.error('Error deleting service:', result.error);
      f7.dialog.alert('Error al eliminar el servicio');
    }
  });
};

// Employees Logic
const openAddEmployee = () => {
  editingEmployee.value = null;
  employeeForm.value = {
    name: '',
    email: '',
    active: true
  };
  showAddEmployee.value = true;
};

const openEditEmployee = (employee: Employee) => {
  console.log('Opening edit employee:', employee);
  editingEmployee.value = employee;
  employeeForm.value = {
    name: employee.name,
    email: employee.email,
    active: employee.active
  };
  showAddEmployee.value = true;
};

const saveEmployee = async () => {
  console.log('Saving employee:', employeeForm.value);
  if (!tenantId.value) return;

  if (!employeeForm.value.name || !employeeForm.value.email) {
    f7.dialog.alert('Por favor completá todos los campos obligatorios.');
    return;
  }

  let result;
  if (editingEmployee.value) {
    console.log('Updating employee:', editingEmployee.value.id);
    result = await employeesStore.updateEmployee(tenantId.value, editingEmployee.value.id, employeeForm.value);
  } else {
    console.log('Adding new employee');
    result = await employeesStore.addEmployee(tenantId.value, employeeForm.value);
  }

  if (result.success) {
    showAddEmployee.value = false;
    f7.toast.create({
      text: editingEmployee.value ? 'Empleado actualizado' : 'Empleado creado',
      closeTimeout: 2000,
      position: 'center',
    }).open();
  } else {
    console.error('Error saving employee:', result.error);
    f7.dialog.alert('Error al guardar el empleado');
  }
};

const deleteEmployee = (employee: Employee) => {
  console.log('Deleting employee:', employee);
  if (!tenantId.value) return;
  
  f7.dialog.confirm(`¿Eliminar empleado "${employee.name}"?`, async () => {
    const result = await employeesStore.deleteEmployee(tenantId.value!, employee.id);
    if (result.success) {
      f7.toast.create({ text: 'Empleado eliminado', closeTimeout: 2000, position: 'center' }).open();
    } else {
      console.error('Error deleting employee:', result.error);
      f7.dialog.alert('Error al eliminar el empleado');
    }
  });
};

// Settings Logic
const loadSettings = async () => {
  if (!tenantId.value) return;
  
  const settings = await availability.getSettings(tenantId.value);
  if (settings) {
    settingsForm.value = {
      openTime: settings.openTime,
      closeTime: settings.closeTime,
      slotInterval: settings.slotInterval,
      closedDays: [...settings.closedDays]
    };
  }
};

const toggleClosedDay = (dayValue: number) => {
  const index = settingsForm.value.closedDays.indexOf(dayValue);
  if (index === -1) {
    settingsForm.value.closedDays.push(dayValue);
  } else {
    settingsForm.value.closedDays.splice(index, 1);
  }
};

const saveSettings = async () => {
  console.log('Saving settings:', settingsForm.value);
  if (!tenantId.value) return;

  if (!settingsForm.value.openTime || !settingsForm.value.closeTime || settingsForm.value.slotInterval <= 0) {
    f7.dialog.alert('Por favor completá todos los campos obligatorios.');
    return;
  }

  try {
    const settingsRef = doc(db, `tenants/${tenantId.value}/settings/schedule`);
    await setDoc(settingsRef, settingsForm.value);
    
    f7.toast.create({
      text: 'Configuración guardada',
      closeTimeout: 2000,
      position: 'center',
    }).open();
  } catch (error: any) {
    console.error('Error saving settings:', error);
    f7.dialog.alert('Error al guardar la configuración');
  }
};

onMounted(() => {
  if (tenantId.value) {
    servicesStore.loadAllServices(tenantId.value);
    employeesStore.loadAllEmployees(tenantId.value);
    loadBookings();
    loadSettings();
  }
});
</script>
