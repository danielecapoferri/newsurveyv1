// VERSIONE 1.2 (Figma "Survey Web" > Survey, node 15508:44251 + "Social proof" 15577:74186).
// Base: v1.1 (titolo intero, non parola per parola). Novità:
// - Progetto: toast grigio con l'emoji "meh" invece di quella triste
// - Comune: box "Più di 50 mila persone supportate qui!" solo per 7 città, con animazione dei volti
// - Dati anagrafici: nuovi testi e box agevolazioni sempre visibile ("Cerchiamo…" → "disponibili" sotto i 36 anni)
// - Nuova schermata "Cosa ottieni con la stima" dopo il tempo di acquisto (o dopo la fase se il tempo non c'è)
// - Barra di progresso ricalcolata con il nuovo step
// Link: .../v1.2/ (pagina v1.2/index.html) oppure ?v=v1-2

import { steps as base } from './base.js';
import progetto from '../steps/progetto.js';
import comune from '../steps/comune.js';
import anagrafici from '../steps/anagrafici.js';
import benefici from '../steps/benefici.js';

const CITY_PROOF = {
  cities: ['Torino', 'Milano', 'Roma', 'Firenze', 'Bologna', 'Venezia', 'Napoli'],
  html: 'Più di <b>50 mila</b> persone supportate qui!',
};

const AGEV = { agevSearching: 'Cerchiamo <b>agevolazioni</b> sul mutuo', agevUnder: 36 };

// Avanzamento barra (%). Chi salta il tempo di acquisto (proposta, compromesso) divide lo stesso tratto in due passi uguali.
const conTempo = (s) => ['iniziato', 'visitato', 'offerta'].includes(s.get('fase'));
const PROGRESS = {
  finalita: 7, progetto: 15, comune: 28, fase: 37, tempo: 46,
  benefici: (s) => (conTempo(s) ? 54 : 50),
  anagrafici1: 63, nucleo: 70, reddituali1: 82, aggiungi: 87, anagrafici2: 91, reddituali2: 95,
};

const OVERRIDES = {
  progetto: { render: progetto({ greyIcon: 'emoji-meh' }) },
  comune: { render: comune({ cityProof: CITY_PROOF }) },
  anagrafici1: { render: anagrafici({ holder: 1, eyebrow: 'Verifica agevolazioni', title: 'Per chi calcoliamo la rata?', ...AGEV }) },
  anagrafici2: { render: anagrafici({ holder: 2, eyebrow: 'Verifica agevolazioni', ...AGEV }) },
};

const steps = [];
for (const s of base) {
  const step = { ...s, ...(OVERRIDES[s.id] || {}) };
  if (PROGRESS[s.id] != null) step.progress = PROGRESS[s.id];
  steps.push(step);
  if (s.id === 'tempo') steps.push({ id: 'benefici', progress: PROGRESS.benefici, render: benefici() });
}

export default { id: 'v1-2', name: 'V1.2', titleEffect: 'block', steps };
