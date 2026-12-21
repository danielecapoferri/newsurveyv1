// VERSIONE 3 (Figma 15674:46324 + finale 15674:47188).
// Uguale alla v1.1 fino al tempo di acquisto (titolo intero, box città, testi). Poi:
// - "Per chi calcoliamo la rata?": riepilogo con le card del 1° e 2° intestatario; ogni card apre un modale
//   full page (entra ed esce dal basso con la X) con anagrafica, dati reddituali minimi e nucleo (solo 1°).
//   L'email si chiede solo al 1° intestatario. Sostituisce anagrafici, nucleo, reddituali, aggiungi e 2° intestatario.
// - Finale: pagina semplice senza loader né bottom sheet, solo telefono + Trustpilot, "🎉 Mario, ci siamo".
// Link: https://danielecapoferri.github.io/newsurveyv1/v3/ (pagina v3/index.html) oppure ?v=v3

import { v1Steps } from './base.js';
import intestatari from '../steps/intestatari.js';
import finalV2 from '../steps/final-v2.js';

const UNTIL = ['finalita', 'progetto', 'comune', 'fase', 'tempo'];

// Barra (%): fino al tempo come la v1.1; il riepilogo intestatari all'82% come nel Figma (280 px su 343).
const steps = [
  ...v1Steps.filter((s) => UNTIL.includes(s.id)),
  { id: 'intestatari', progress: 82, render: intestatari() },
  { id: 'final', progress: 100, render: finalV2({ email: false, trustpilot: true, emojiPrefix: '🎉 ' }) },
];

export default { id: 'v3', name: 'V3 (intestatari in modale)', titleEffect: 'block', steps };
