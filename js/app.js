import { createState } from './core/state.js';
import { createRouter } from './core/router.js';

// Variante scelta dall'indirizzo (?v=<nome file in js/flows/>) o dalla pagina (<html data-variant>, es. v1.1/index.html). Default: base
const params = new URLSearchParams(location.search);
const variant = (params.get('v') || document.documentElement.dataset.variant || 'base').replace(/[^a-z0-9-]/gi, '');

// la variante attiva è anche un attributo di <html>, così gli stili di una variante restano confinati
document.documentElement.dataset.variant = variant;

async function boot() {
  let flow;
  try {
    flow = (await import(`./flows/${variant}.js`)).default;
  } catch (e) {
    console.warn(`Variante "${variant}" non trovata, uso il flusso base`, e);
    flow = (await import('./flows/base.js')).default;
  }
  const state = createState(flow.id);
  if (params.get('reset') === '1') {
    state.reset();
    params.delete('reset');
    const q = params.toString();
    history.replaceState(null, '', location.pathname + (q ? `?${q}` : ''));
  }
  const router = createRouter({ flow, state, mount: document.getElementById('app') });
  router.start();
  window.__survey = { flow, state, router }; // comodo per il debug da console
}

boot();
