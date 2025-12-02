// Main Application Entry Point
import { createApp } from 'vue';
import { createPinia } from 'pinia';
import Framework7 from 'framework7/lite-bundle';
import Framework7Vue, { registerComponents } from 'framework7-vue/bundle';
import App from './App.vue';
import router from './router';
import { useAuth } from './composables/useAuth';

// Import Framework7 Styles
import 'framework7/css/bundle';

// Import Custom Styles
import './style.css';

// Init Framework7Vue Plugin
Framework7.use(Framework7Vue);

// Create Pinia store
const pinia = createPinia();

// Create Vue App
const app = createApp(App);

// Register Framework7 Vue components
registerComponents(app);

// Use plugins
app.use(pinia);
app.use(router);

// Initialize auth
const { initAuth } = useAuth();
initAuth();

// Mount app
app.mount('#app');
