// FLUSSO BASE (versione Figma "Survey Web", mobile).
// Qui c'è tutto quello che serve per fare varianti A/B: ordine degli step, condizioni
// (`when`), avanzamento della barra (`progress`, in %) e testi (passati alle factory).
// Una variante copia questo array e cambia solo ciò che le serve: vedi flows/esempio-b.js.

import finalita from '../steps/finalita.js';
import progetto from '../steps/progetto.js';
import comune, { comuneName } from '../steps/comune.js';
import choice from '../steps/choice.js';
import anagrafici from '../steps/anagrafici.js';
import nucleo from '../steps/nucleo.js';
import reddituali from '../steps/reddituali.js';
import aggiungi from '../steps/aggiungi.js';
import final from '../steps/final.js';

export const FASI = [
  { value: 'iniziato', label: 'Ho appena iniziato', eco: 'Hai appena iniziato' },
  { value: 'visitato', label: 'Ho visitato alcuni immobili', eco: 'Hai visitato alcuni immobili' },
  { value: 'offerta', label: 'Sto per fare un’offerta', eco: 'Stai per fare un’offerta' },
  { value: 'proposta', label: 'Ho già fatto una proposta', eco: 'Hai già fatto una proposta' },
  { value: 'compromesso', label: 'Ho firmato il compromesso', eco: 'Hai firmato il compromesso' },
];

export const steps = [
  { id: 'finalita', progress: 7, header: { back: false }, render: finalita() },
  { id: 'progetto', progress: 15, render: progetto() },
  { id: 'comune', progress: 30, render: comune() },
  {
    id: 'fase', progress: 41,
    render: choice({
      key: 'fase',
      eyebrow: (ctx) => (ctx.get('comune') ? `Cerchi a ${comuneName(ctx.get('comune'))}` : 'Perfetto!'),
      title: 'Come va la ricerca di casa?',
      options: FASI,
      info: { title: 'Perché lo chiediamo?', text: 'Ci permette di mostrarti le soluzioni di mutuo più adatte alla tua situazione' },
    }),
  },
  {
    id: 'tempo', progress: 51,
    // solo chi ha appena iniziato, ha visitato o sta per fare un'offerta
    when: (s) => ['iniziato', 'visitato', 'offerta'].includes(s.get('fase')),
    render: choice({
      key: 'tempo',
      eyebrow: (ctx) => FASI.find((f) => f.value === ctx.get('fase'))?.eco || '',
      title: 'Tra quanto pensi di comprare casa?',
      options: [
        { value: '0-3', label: '0-3 mesi' },
        { value: '3-6', label: '3-6 mesi' },
        { value: '6-12', label: '6-12 mesi' },
        { value: '12+', label: 'Oltre 12 mesi' },
      ],
    }),
  },
  { id: 'anagrafici1', progress: 63, render: anagrafici({ holder: 1 }) },
  { id: 'nucleo', progress: 70, render: nucleo() },
  { id: 'reddituali1', progress: 83, render: reddituali({ holder: 1 }) },
  { id: 'aggiungi', progress: 87, render: aggiungi() },
  { id: 'anagrafici2', progress: 90, when: (s) => s.get('aggiungi') === 'si', render: anagrafici({ holder: 2 }) },
  { id: 'reddituali2', progress: 95, when: (s) => s.get('aggiungi') === 'si', render: reddituali({ holder: 2 }) },
  { id: 'final', header: false, render: final(), onEnter: (el) => el.onEnterFinal() },
];

// V1 (link principale, 2026-12-21): come gli step qui sopra, più box città e dati anagrafici della v1.2
// (Figma 15508:44444). Dal 2026-12-21 anche nella v1.1 (importa `v1Steps`). `steps` resta com'era perché v1.2, v2 e le varianti lo copiano.
const V1_CITY_PROOF = {
  cities: ['Torino', 'Milano', 'Roma', 'Firenze', 'Bologna', 'Venezia', 'Napoli'],
  html: 'Più di <b>50 mila</b> persone supportate qui!',
};
const V1_AGEV = { agevSearching: 'Cerchiamo <b>agevolazioni</b> sul mutuo', agevUnder: 36 };
const V1_OVERRIDES = {
  comune: { render: comune({ cityProof: V1_CITY_PROOF }) },
  anagrafici1: { render: anagrafici({ holder: 1, eyebrow: 'Verifica agevolazioni', title: 'Per chi calcoliamo la rata?', ...V1_AGEV }) },
  anagrafici2: { render: anagrafici({ holder: 2, eyebrow: 'Verifica agevolazioni', ...V1_AGEV }) },
};
export const v1Steps = steps.map((s) => ({ ...s, ...(V1_OVERRIDES[s.id] || {}) }));

export default { id: 'base', name: 'V1', steps: v1Steps };
