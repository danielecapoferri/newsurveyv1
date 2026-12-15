import { h, asset } from '../core/dom.js';
import { intro, selectGroup, AUTO_NEXT_MS } from '../components/ui.js';
import { banksMarquee } from '../components/marquee.js';

// Step 1: "Che mutuo cerchi?". Al tap su prima/seconda casa si va avanti, surroga non è cliccabile.
export default (copy = {}) => (ctx) => {
  const c = {
    eyebrow: 'Simulazione gratuita',
    title: 'Che mutuo cerchi?',
    options: [
      { value: 'prima', label: 'Mutuo prima casa' },
      { value: 'seconda', label: 'Mutuo seconda casa' },
      { value: 'surroga', label: 'Surroga', disabled: true },
    ],
    speedTitle: 'Fai tutto in 3 minuti',
    speedText: 'Calcola la tua rata mensile e scopri il tuo importo massimo',
    ...copy,
  };

  const group = selectGroup({
    options: c.options,
    value: ctx.get('finalita'),
    onSelect: (v) => {
      // se cambia finalità, il progetto va ricontrollato (seconda casa ha il limite al 95%)
      ctx.set('finalita', v);
      setTimeout(ctx.next, AUTO_NEXT_MS);
    },
  });

  const speed = h('div', { class: 'speed' },
    h('div', { class: 'speed-immo' },
      h('div', { class: 'speed-immo-inner' }, h('img', { src: asset('assets/img/mascotte-dark.png'), alt: '' }))),
    h('div', {},
      h('p', { class: 'speed-title' }, c.speedTitle),
      h('p', { class: 'speed-text' }, c.speedText)));

  group.el.dataset.reveal = '';
  speed.dataset.reveal = '';
  const banks = banksMarquee();
  banks.dataset.reveal = '';

  return h('section', { class: 'screen is-finalita' },
    h('div', { class: 'stack gap-32' },
      intro(c.eyebrow, c.title),
      h('div', { class: 'stack gap-24' }, group.el, speed)),
    h('div', { class: 'finalita-bottom' }, banks));
};
