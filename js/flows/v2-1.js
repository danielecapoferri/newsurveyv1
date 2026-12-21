// VERSIONE 2.1: la v2 con l'email in uno step suo (Figma 15674:32225), subito dopo i dati anagrafici del 1° intestatario.
// Lo step finale chiede solo il telefono, senza etichetta, con il box Trustpilot sotto (Figma 15674:45853);
// il resto del finale (mascotte animata, consensi, testi) è quello della v2.
// Obiettivo del test: separare l'email da nome/cognome/data per vedere quale dei due fa uscire gli utenti.
// Link: https://danielecapoferri.github.io/newsurveyv2/v2.1/ (cartella ../sito-v2/v2.1) oppure ?v=v2-1 in locale

import { steps as v2Steps, decorate } from './v2.js';
import email from '../steps/email.js';
import finalV2 from '../steps/final-v2.js';

// Barra (%): stessa della v2 con lo step email tra anagrafici e nucleo.
// Chi salta il tempo di acquisto ha anagrafici a 53 invece di 58, come nella v2.
const conTempo = (s) => ['iniziato', 'visitato', 'offerta'].includes(s.get('fase'));
const PROGRESS = {
  anagrafici1: (s) => (conTempo(s) ? 58 : 53),
  email: (s) => (conTempo(s) ? 64 : 60),
  nucleo: 70, reddituali1: 81, aggiungi: 87, anagrafici2: 91, reddituali2: 95, final: 100,
};

const steps = [];
for (const s of v2Steps) {
  const step = s.id === 'final' ? { ...s, render: finalV2({ email: false, trustpilot: true }) } : { ...s };
  if (PROGRESS[s.id] != null) step.progress = PROGRESS[s.id];
  steps.push(step);
  if (s.id === 'anagrafici1') steps.push({ id: 'email', progress: PROGRESS.email, render: email() });
}

// styleAs: usa gli stili della v2 (css/v2.css è confinato sotto html[data-variant="v2"])
export default { id: 'v2-1', name: 'V2.1 (email a parte)', titleEffect: 'v2', styleAs: 'v2', decorate, steps };
