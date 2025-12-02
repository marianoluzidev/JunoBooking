<template>
  <f7-app v-bind="f7params">
    <router-view />
  </f7-app>
</template>

<script lang="ts" setup>
import { onMounted } from 'vue';
import { useTenant } from './composables/useTenant';

const { extractTenantSlug } = useTenant();

// Framework7 Parameters
const f7params = {
  name: 'Booking App',
  theme: 'ios',
  routes: [], // Routes are handled by Vue Router
  touch: {
    tapHold: true
  },
  dialog: {
    buttonOk: 'Aceptar',
    buttonCancel: 'Cancelar'
  }
};

onMounted(() => {
  // Extract tenant from URL
  extractTenantSlug();
});
</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

:root {
  --f7-font-family: 'Inter', -apple-system, SF Pro Text, SF UI Text, system-ui, Helvetica Neue, Helvetica, Arial, sans-serif;
}

body {
  margin: 0;
  padding: 0;
  font-family: var(--f7-font-family);
}

* {
  box-sizing: border-box;
}
</style>
