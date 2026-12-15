// ESEMPIO di variante A/B: si apre con ?v=esempio-b
// Parte dal flusso base e cambia solo quello che serve. Qui, a titolo di esempio:
// - Nucleo familiare spostato prima dei dati anagrafici
// - titolo dello step Progetto diverso
// Duplica questo file (es. variante-c.js) per creare nuove versioni.

import { steps as base } from './base.js';
import progetto from '../steps/progetto.js';

const byId = Object.fromEntries(base.map((s) => [s.id, s]));

const steps = [
  byId.finalita,
  { ...byId.progetto, render: progetto({ title: 'Raccontaci il tuo progetto' }) },
  byId.comune,
  byId.fase,
  byId.tempo,
  { ...byId.nucleo, progress: 63 },
  { ...byId.anagrafici1, progress: 70 },
  byId.reddituali1,
  byId.aggiungi,
  byId.anagrafici2,
  byId.reddituali2,
  byId.final,
];

export default { id: 'esempio-b', name: 'Esempio B', steps };
