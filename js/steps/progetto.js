import { h, collapsible } from '../core/dom.js';
import { toNumber, euro } from '../core/format.js';
import { intro, button, banner } from '../components/ui.js';
import { moneyField } from '../components/fields.js';

// Regole del progetto (prezzo casa / importo mutuo) e del toast sui tassi.
// LTV = mutuo / prezzo casa. Soglie concordate con Daniele (2026-12-15).
export const RULES = {
  min: 30000,
  max: 15000000,
  maxDigits: 8,
  ltvGood: 0.80,      // fino a qui: toast azzurro "Tassi vantaggiosi"
  ltvFew: 0.95,       // da qui: "Poche soluzioni" + bandierina nel chip
  secondaCasaMax: 0.95, // seconda casa: errore da 95% in su
};

const MSG = {
  min: 'L’importo deve essere almeno di € 30.000',
  max: 'L’importo non può superare € 15 milioni.',
  mutuoOverPrice: 'L’importo di mutuo non può superare il valore dell’immobile',
  priceUnderMutuo: 'Il valore dell’immobile deve essere maggiore o uguale all’importo di mutuo',
  secondaCasa: 'Per una seconda casa, l’importo deve essere inferiore al 95% del valore dell’immobile',
};

export default (copy = {}) => (ctx) => {
  const fin = ctx.get('finalita');
  const c = {
    eyebrow: fin === 'seconda' ? 'Mutuo seconda casa' : 'Mutuo prima casa',
    title: 'Partiamo dal tuo progetto',
    priceLabel: 'Prezzo casa',
    pricePh: 'Prezzo o stima',
    mutuoLabel: 'Importo mutuo',
    mutuoPh: 'Inserisci importo',
    greyIcon: 'emoji-sad', // icona del toast grigio (tassi più elevati / poche soluzioni). v1.2: 'emoji-meh'
    sirenSvg: false, // v2: sirena vettoriale animata al posto dell'emoji 🚨 nel chip del 100%
    ...copy,
  };

  const price = moneyField({ label: c.priceLabel, placeholder: c.pricePh, maxDigits: RULES.maxDigits, value: ctx.get('prezzo') });
  const mutuo = moneyField({ label: c.mutuoLabel, placeholder: c.mutuoPh, maxDigits: RULES.maxDigits, withChip: true, value: ctx.get('mutuo') });
  const toast = banner();
  toast.el.classList.add('is-tall');
  const toastWrap = collapsible(toast.el, { eatGap: 16 });
  const cta = button('Prosegui', () => ctx.next());

  // la sirena si anima solo quando il chip arriva al 100%, non a ogni tasto
  let lastPct = null;

  // l'errore di relazione (mutuo > prezzo) si mostra sul campo che si sta modificando
  let relationOwner = 'mutuo';
  // un campo "mostra" i suoi errori dopo il primo blur; poi li aggiorna mentre scrivi
  const shown = { price: ctx.get('prezzo') != null, mutuo: ctx.get('mutuo') != null };

  function evaluate() {
    const p = toNumber(price.value());
    const m = toNumber(mutuo.value());
    const pOk = p != null && p >= RULES.min && p <= RULES.max;

    // errori "base"
    let pErr = p == null ? '' : p < RULES.min ? MSG.min : p > RULES.max ? MSG.max : '';
    let mErr = m == null ? '' : m < RULES.min ? MSG.min : m > RULES.max ? MSG.max : '';
    let mImmediate = m != null && m > RULES.max;
    const pImmediate = p != null && p > RULES.max;

    // errori di relazione
    if (pOk && m != null && !mErr) {
      if (m > p) {
        if (relationOwner === 'price') pErr = MSG.priceUnderMutuo;
        else { mErr = MSG.mutuoOverPrice; mImmediate = true; }
      } else if (fin === 'seconda' && m / p >= RULES.secondaCasaMax) {
        mErr = MSG.secondaCasa; mImmediate = true;
      }
    }

    const showP = pErr && (shown.price || pImmediate) ? pErr : '';
    const showM = mErr && (shown.mutuo || mImmediate) ? mErr : '';
    price.setError(showP);
    mutuo.setError(showM);

    // chip "% della casa"
    if (pOk && m) {
      const ltv = m / p;
      const pct = Math.round(ltv * 100);
      // emoji d'allarme solo quando il chip mostra esattamente 100% (richiesta Daniele)
      let flag = '';
      if (pct === 100) flag = c.sirenSvg ? sirenHTML(lastPct !== 100) : '<span class="flag">🚨</span>';
      mutuo.setChip(`${flag}<b>${pct}%</b> della casa`);
      lastPct = pct;
    } else { mutuo.setChip(null); lastPct = null; }

    // toast tassi: solo con prezzo casa valido e nessun errore visibile
    const canToast = pOk && !showP && !showM && !(m != null && m > p);
    if (canToast) {
      const ltv = m ? m / p : 0;
      let state;
      if (ltv <= RULES.ltvGood) state = { tone: 'blue', iconName: 'check-circle', html: `Tassi vantaggiosi<b> fino a ${euro(p * RULES.ltvGood)} (80%)</b>` };
      else if (ltv < RULES.ltvFew) state = { tone: 'grey', iconName: c.greyIcon, html: `Tassi più elevati<b> oltre i ${euro(p * RULES.ltvGood)} (80%)</b>` };
      else state = { tone: 'grey', iconName: c.greyIcon, html: `Poche soluzioni<b> oltre i ${euro(p * RULES.ltvFew)} (95%)</b>` };
      toast.set(state, { animate: toastWrap.isOpen() });
      toastWrap.setOpen(true);
    } else {
      toastWrap.setOpen(false);
    }

    const valid = pOk && m != null && !mErr && !pErr && m >= RULES.min;
    cta.setEnabled(valid);
    ctx.set('prezzo', p ?? undefined);
    ctx.set('mutuo', m ?? undefined);
  }

  price.onInput(() => { relationOwner = 'price'; evaluate(); });
  mutuo.onInput(() => { relationOwner = 'mutuo'; evaluate(); });
  price.onBlur((v) => { if (v) shown.price = true; evaluate(); });
  mutuo.onBlur((v) => { if (v) shown.mutuo = true; evaluate(); });
  evaluate();

  price.el.dataset.reveal = '';
  mutuo.el.dataset.reveal = '';
  cta.dataset.reveal = '';

  return h('section', {},
    h('div', { class: 'stack gap-32' },
      intro(c.eyebrow, c.title),
      h('div', { class: 'stack gap-24' },
        price.el,
        h('div', { class: 'stack gap-16' }, mutuo.el, toastWrap)),
      cta));
};

// Sirena in vettoriale (stile emoji 🚨): cupola rossa con riflesso, base scura, raggi di luce.
// Con animate=true entra con un piccolo rimbalzo, oscilla e lampeggia due volte, poi si ferma.
export function sirenHTML(animate) {
  return `<span class="siren${animate ? ' is-new' : ''}" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16">
  <g class="siren-rays" stroke="#FFB020" stroke-width="1.6" stroke-linecap="round">
    <path d="M12 1.6v2.6"/><path d="M4.1 4.6l1.8 1.8"/><path d="M19.9 4.6l-1.8 1.8"/><path d="M1.6 11.4h2.5"/><path d="M19.9 11.4h2.5"/>
  </g>
  <g class="siren-body">
    <path d="M6.2 17.2V12a5.8 5.8 0 0 1 11.6 0v5.2z" fill="#E8202E"/>
    <path d="M12 6.2a5.8 5.8 0 0 1 5.8 5.8v5.2h-2.6V12A5.8 5.8 0 0 0 12 6.2z" fill="#B5121D" opacity=".55"/>
    <path d="M8.6 15.6v-3.4a3.4 3.4 0 0 1 2.2-3.2" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".85"/>
    <rect x="4.2" y="17.2" width="15.6" height="3.6" rx="1.2" fill="#3A4048"/>
    <rect x="4.2" y="17.2" width="15.6" height="1.3" rx=".65" fill="#5B636D"/>
  </g>
</svg></span>`;
}
