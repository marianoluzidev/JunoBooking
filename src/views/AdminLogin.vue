<template>
  <f7-page>
    <f7-navbar title="Administrador">
      <f7-nav-left>
        <f7-link icon="f7:chevron_left" @click="router.back()">Volver</f7-link>
      </f7-nav-left>
    </f7-navbar>
    
    <div class="page-content">
      <f7-block-title>Iniciar Sesión</f7-block-title>
      
      <f7-list no-hairlines>
        <f7-list-input
          label="Email"
          type="email"
          placeholder="admin@ejemplo.com"
          :value="email"
          @input="email = ($event.target as HTMLInputElement).value"
          clear-button
        ></f7-list-input>

        <f7-list-input
          label="Password"
          type="password"
          placeholder="Contraseña"
          :value="password"
          @input="password = ($event.target as HTMLInputElement).value"
          clear-button
        ></f7-list-input>
      </f7-list>

      <f7-block>
        <f7-button fill large :disabled="loading" @click="handleLogin">
          {{ loading ? 'Ingresando...' : 'Iniciar Sesión' }}
        </f7-button>
      </f7-block>

      <f7-block v-if="error" class="text-color-red">
        {{ error }}
      </f7-block>
    </div>
  </f7-page>
</template>

<script lang="ts" setup>
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuth } from '../composables/useAuth';
import { f7 } from 'framework7-vue';

const route = useRoute();
const router = useRouter();
const { login } = useAuth();

const email = ref('');
const password = ref('');
const loading = ref(false);
const error = ref('');

const handleLogin = async () => {
  if (!email.value || !password.value) {
    error.value = 'Por favor complete todos los campos';
    return;
  }

  loading.value = true;
  error.value = '';

  const result = await login(email.value, password.value);

  if (result.success) {
    f7.dialog.alert('Login exitoso', 'Bienvenido');
    router.push(`/t/${route.params.tenantSlug}/admin/dashboard`);
  } else {
    error.value = result.error || 'Error al iniciar sesión';
  }

  loading.value = false;
};
</script>
