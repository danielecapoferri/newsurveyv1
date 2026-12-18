import { h } from '../core/dom.js';
import { firstName, capitalize, digits } from '../core/format.js';
import { intro, button, checkbox } from '../components/ui.js';
import { textField, phoneField } from '../components/fields.js';

// v2 · Schermata finale (Figma 15613:92839): pagina normale, niente loader né bottom sheet.
// Due etichette separate per telefono ed email, bottone "Prosegui".
export default (copy = {}) => (ctx) => {
  const name = capitalize(firstName(ctx.get('h1_nome')));
  const c = {
    eyebrow: name ? `${name}, ci siamo` : 'Ci siamo',
    title: 'La tua stima è pronta!',
    phoneLabel: 'Inserisci il tuo numero',
    emailLabel: 'Inserisci la tua email',
    cta: 'Prosegui',
    ...copy,
  };

  const phone = phoneField({ label: c.phoneLabel, value: ctx.get('telefono') });
  const email = textField({ label: c.emailLabel, placeholder: 'Indirizzo email', iconLeft: 'mail', type: 'email', inputmode: 'email', autocomplete: 'email', enterkeyhint: 'done', value: ctx.get('email') });
  const cta = button(c.cta, () => { /* per ora al tap non succede nulla */ });
  const terms = checkbox({ html: 'Confermo la presa visione dei <b>Termini del servizio</b> gratuito e dell’<b>Informativa trasparenza*</b>', checked: !!ctx.get('termini'), onChange: (v) => { ctx.set('termini', v || undefined); validate(); } });
  const privacy = checkbox({ html: 'Informativa Privacy: confermo la presa visione e acconsento al <b>Trattamento dei dati</b>*', checked: !!ctx.get('privacy'), onChange: (v) => { ctx.set('privacy', v || undefined); validate(); } });

  function validate() {
    const ph = digits(phone.value());
    const em = email.value().trim();
    ctx.set('telefono', ph || undefined);
    ctx.set('email', em || undefined);
    const ok = ph.length >= 9 && ph.length <= 10 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em) && terms.get() && privacy.get();
    cta.setEnabled(ok);
  }
  phone.onInput(validate); email.onInput(validate);
  validate();

  const checks = h('div', { class: 'stack gap-12' }, terms.el, privacy.el);
  const legal = h('div', { class: 'legal' },
    h('p', {}, 'Trasparenza: foglio informativo e mediazione gratuita.'),
    h('p', {}, 'Redatto in conformità a quanto previs... ', h('b', {}, 'Continua a leggere')));
  [phone.el, email.el, checks, cta, legal].forEach((e) => (e.dataset.reveal = ''));

  return h('section', {},
    h('div', { class: 'stack gap-24' },
      h('div', { class: 'stack gap-32' },
        intro(c.eyebrow, c.title),
        h('div', { class: 'stack gap-32' }, h('div', { class: 'stack gap-24' }, phone.el, email.el), checks)),
      cta,
      legal));
};
