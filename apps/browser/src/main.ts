import { mount } from 'svelte';
import App from './App.svelte';
import '@mdfriday/ui/themes/default.css';
import '@mdfriday/ui/themes/glass.css';
import '@mdfriday/ui/themes/slate.css';
import '@mdfriday/ui/themes/zinc.css';
import '@mdfriday/ui/themes/stone.css';
import '@mdfriday/ui/themes/neutral.css';
import './app.css';

mount(App, { target: document.getElementById('app')! });
