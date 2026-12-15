import { h } from '../core/dom.js';
import { norm } from '../core/format.js';
import { intro, button } from '../components/ui.js';
import { textField } from '../components/fields.js';
import { COMUNI } from '../../data/comuni.js';

// Indice di ricerca costruito una volta sola
const INDEX = COMUNI.map((label) => ({ label, key: norm(label) }));
export const COMUNE_RULES = { minChars: 2, maxResults: 50 };

export default (copy = {}) => (ctx) => {
  const c = {
    eyebrow: 'Perfetto!',
    title: 'Dove vuoi comprare casa?',
    label: 'Comune immobile',
    placeholder: 'Inizia a scrivere...',
    ...copy,
  };

  const field = textField({ label: c.label, placeholder: c.placeholder, iconLeft: 'map-pin', autocapitalize: 'words', enterkeyhint: 'search', value: ctx.get('comune') });
  field.input.setAttribute('role', 'combobox');
  field.input.setAttribute('aria-autocomplete', 'list');
  const cta = button('Prosegui', () => ctx.next());
  let list = null;

  const selected = () => ctx.get('comune');

  function closeList() { list?.remove(); list = null; field.input.setAttribute('aria-expanded', 'false'); }

  function openList(q) {
    const nq = norm(q.trim());
    const results = INDEX.filter((x) => x.key.startsWith(nq)).slice(0, COMUNE_RULES.maxResults);
    closeList();
    if (!results.length) return;
    list = h('div', { class: 'ac-list', role: 'listbox' },
      results.map((r) => h('button', {
        class: 'ac-item', type: 'button', role: 'option',
        on: {
          pointerdown: (e) => e.preventDefault(), // non far perdere il focus prima del click
          click: () => choose(r.label),
        },
      }, r.label)));
    field.box.after(list);
    field.input.setAttribute('aria-expanded', 'true');
  }

  function choose(label) {
    field.setValue(label);
    ctx.set('comune', label);
    closeList();
    field.input.blur();
    cta.setEnabled(true);
  }

  field.onInput((v) => {
    // se modifico il testo dopo aver scelto, la scelta non vale più
    if (selected() && v !== selected()) ctx.set('comune', undefined);
    cta.setEnabled(!!selected() && v === selected());
    if (v.trim().length >= COMUNE_RULES.minChars) openList(v); else closeList();
  });
  field.onBlur(() => setTimeout(closeList, 120));
  field.input.addEventListener('focus', () => {
    const v = field.value();
    if (!selected() && v.trim().length >= COMUNE_RULES.minChars) openList(v);
  });
  cta.setEnabled(!!selected());

  field.el.dataset.reveal = '';
  cta.dataset.reveal = '';

  return h('section', {},
    h('div', { class: 'stack gap-32' },
      intro(c.eyebrow, c.title),
      field.el,
      cta));
};

// "Roma (RM)" -> "Roma"
export const comuneName = (label) => (label || '').replace(/\s*\([A-Z]{2}\)\s*$/, '');
