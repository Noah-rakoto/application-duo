import { createApp } from 'vue';
import { IonicVue } from '@ionic/vue';
import { defineCustomElements } from '@ionic/pwa-elements/loader';
import App from './App.vue';
import router from './router';
import { appliquerTheme, lireThemeEnregistre } from './services/preferenceService';

import '@ionic/vue/css/core.css';
import '@ionic/vue/css/normalize.css';
import '@ionic/vue/css/structure.css';
import '@ionic/vue/css/typography.css';
import '@ionic/vue/css/padding.css';
import '@ionic/vue/css/text-alignment.css';
import '@ionic/vue/css/flex-utils.css';
import '@ionic/vue/css/display.css';
import '@ionic/vue/css/palettes/dark.class.css';
import './theme/variables.css';

defineCustomElements(window);          // autoiser la camera

const app = createApp(App).use(IonicVue).use(router)

// Thème lu dans SQLite avant l'affichage, pour éviter un flash de la mauvaise couleur
Promise.all([router.isReady(), lireThemeEnregistre().then(appliquerTheme)]).then(() => {
  app.mount('#app');
});
