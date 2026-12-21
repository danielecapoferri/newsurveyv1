// VERSIONE 2 (Figma "Survey Web" > Survey, node 15469:26211).
// La mascotte Immo accompagna tutto il percorso: un cerchio accanto a occhiello e titolo, una versione per step.
// Per ora le mascotte sono ferme (le animazioni arriveranno dopo).
// Rispetto alla v1.2:
// - testata con mascotte, titolo 20/32
// - Finalità: "Che mutuo stai cercando?", banner senza mascotte, in basso "Più di 500 mila utenti supportati" + cuori
// - Aggiungi: "Mario, ci siamo quasi!" e "Vuoi aggiungere un secondo intestatario?"
// - Finale: pagina semplice (niente loader), etichette separate, bottone "Prosegui", barra piena
// - niente schermata "Cosa ottieni con la stima" (non c'è nel Figma v2)
// - sirena vettoriale animata nel chip del 100%
// - passaggio tra step: il cerchio resta fermo, i contenuti arrivano a cascata dal lato di navigazione
// Link: https://danielecapoferri.github.io/newsurveyv2/ (cartella ../sito-v2, repo newsurveyv2) oppure ?v=v2 in locale

import { h, asset } from '../core/dom.js';
import { steps as base } from './base.js';
import finalita from '../steps/finalita.js';
import progetto from '../steps/progetto.js';
import comune from '../steps/comune.js';
import anagrafici from '../steps/anagrafici.js';
import aggiungi from '../steps/aggiungi.js';
import finalV2 from '../steps/final-v2.js';
import { mascotCLayers } from '../components/mascot-c.js';

const CITY_PROOF = {
  cities: ['Torino', 'Milano', 'Roma', 'Firenze', 'Bologna', 'Venezia', 'Napoli'],
  html: 'Più di <b>50 mila</b> persone supportate qui!',
};
const AGEV = { agevSearching: 'Cerchiamo <b>agevolazioni</b> sul mutuo', agevUnder: 36 };

// Mascotte per step: export 4x dei cerchi del Figma v2 (assets/img/mascotte-v2/)
const MASCOT = {
  finalita: 'finalita', progetto: 'progetto', comune: 'comune', fase: 'fase', tempo: 'tempo',
  anagrafici1: 'anagrafici1', nucleo: 'nucleo', reddituali1: 'reddituali', aggiungi: 'aggiungi',
  anagrafici2: 'anagrafici2', reddituali2: 'reddituali', final: 'final',
  email: 'email', // solo v2.1 (Figma 15674:32225)
};

// Barra (%). Chi salta il tempo di acquisto divide lo stesso tratto in due passi uguali.
const conTempo = (s) => ['iniziato', 'visitato', 'offerta'].includes(s.get('fase'));
const PROGRESS = {
  finalita: 7, progetto: 15, comune: 28, fase: 38, tempo: 48,
  anagrafici1: (s) => (conTempo(s) ? 58 : 53),
  nucleo: 68, reddituali1: 80, aggiungi: 87, anagrafici2: 91, reddituali2: 95, final: 100,
};

const OVERRIDES = {
  finalita: { render: finalita({ title: 'Che mutuo stai cercando?', speedMascot: false, bottom: 'proof' }) },
  progetto: { render: progetto({ greyIcon: 'emoji-meh', sirenSvg: true }) },
  comune: { render: comune({ cityProof: CITY_PROOF }) },
  anagrafici1: { render: anagrafici({ holder: 1, eyebrow: 'Verifica agevolazioni', title: 'Per chi calcoliamo la rata?', ...AGEV }) },
  anagrafici2: { render: anagrafici({ holder: 2, eyebrow: 'Verifica agevolazioni', ...AGEV }) },
  aggiungi: { render: aggiungi({ eyebrowSuffix: '!', title: 'Vuoi aggiungere un secondo intestatario?' }) },
  final: { header: undefined, onEnter: undefined, render: finalV2() },
};

export const steps = base.map((s) => {
  const step = { ...s, ...(OVERRIDES[s.id] || {}) };
  if (PROGRESS[s.id] != null) step.progress = PROGRESS[s.id];
  return step;
});

// Testata v2: il blocco occhiello + titolo diventa una riga con il cerchio della mascotte a sinistra
export function decorate(el, step) {
  const name = MASCOT[step.id];
  const introEl = el.querySelector('.intro');
  if (!name || !introEl) return;
  introEl.dataset.introText = '';
  // schermata finale: mascotte a livelli, animata come la versione C del Figma (senza cuoricini)
  const circle = step.id === 'final'
    ? h('div', { class: 'mascot', 'data-mascot': 'c' }, mascotCLayers())
    : h('div', { class: 'mascot', 'data-mascot': '' },
      h('img', { src: asset(`assets/img/mascotte-v2/${name}.png`), alt: '', width: 56, height: 56, draggable: false }));
  const row = h('div', { class: 'intro-row' });
  introEl.replaceWith(row);
  row.append(circle, introEl);
}

export default { id: 'v2', name: 'V2 (mascotte)', titleEffect: 'v2', decorate, steps };
