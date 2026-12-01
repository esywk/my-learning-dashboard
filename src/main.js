import { createApp } from 'vue';
import './style.css';
import App from './App.vue';
import router from './router';

// Fluent 2 design system: theme tokens + all web components
import { setTheme } from '@fluentui/web-components/theme/set-theme.js';
import { webLightTheme } from '@fluentui/tokens';
import '@fluentui/web-components/web-components.js';

// Card surface is no longer shipped by @fluentui/web-components 3.x,
// so the project registers a small local element that follows the same
// --card-border-radius / --card-elevation token contract.
import './components/fluent-card.js';

setTheme(webLightTheme);

const app = createApp(App);
app.use(router);
app.mount('#app');
