// Coreografia d'ingresso degli step.
// Prima visita: occhiello in dissolvenza, titolo che compare parola per parola (reference Rocket),
// poi gli elementi sotto a cascata. Visite successive: comparsa rapida, nessuna attesa.

export const TIMING = {
  eyebrowDelay: 60,      // ms prima dell'occhiello
  titleDelay: 180,       // ms prima della prima parola
  wordStagger: 70,       // ms tra una parola e l'altra
  wordDuration: 520,
  itemsAfterTitle: -80,  // gli elementi partono poco prima che finisca il titolo
  itemStagger: 70,
  itemsAfterBlockTitle: 140, // titleEffect 'block': gli elementi partono poco dopo il titolo
};

function splitWords(el) {
  const text = el.textContent;
  el.textContent = '';
  const parts = text.split(/(\s+)/).filter(Boolean);
  const words = [];
  for (const p of parts) {
    if (/^\s+$/.test(p)) { el.appendChild(document.createTextNode(p)); continue; }
    const s = document.createElement('span');
    s.className = 'reveal-word';
    s.textContent = p;
    el.appendChild(s);
    words.push(s);
  }
  el.setAttribute('aria-label', text);
  return words;
}

function revealItem(el, delay) {
  el.classList.add('reveal-item');
  el.style.animationDelay = `${delay}ms`;
  el.addEventListener('animationend', () => {
    el.classList.remove('reveal-item');
    el.style.animationDelay = '';
  }, { once: true });
}

/**
 * root: lo screen. Cerca [data-eyebrow], [data-title], [data-reveal].
 * first: true se lo step non è mai stato visto.
 * titleEffect: 'words' = parola per parola (v1) · 'block' = titolo intero con lo stesso effetto degli altri elementi (v1.1)
 */
export function playIntro(root, { first, delay = 0, titleEffect = 'words' } = {}) {
  const eyebrow = root.querySelector('[data-eyebrow]');
  const title = root.querySelector('[data-title]');
  const items = [...root.querySelectorAll('[data-reveal]')];

  if (!first) return 0;

  let t = delay;
  if (eyebrow) {
    eyebrow.classList.add('reveal-fade');
    eyebrow.style.animationDelay = `${t + TIMING.eyebrowDelay}ms`;
  }
  let titleEnd = t + TIMING.titleDelay;
  if (title && titleEffect === 'block') {
    revealItem(title, titleEnd);
  } else if (title) {
    const words = splitWords(title);
    words.forEach((w, i) => {
      w.style.animationDelay = `${t + TIMING.titleDelay + i * TIMING.wordStagger}ms`;
    });
    titleEnd = t + TIMING.titleDelay + Math.max(0, words.length - 1) * TIMING.wordStagger + TIMING.wordDuration;
  }
  const start = titleEnd + (titleEffect === 'block' ? TIMING.itemsAfterBlockTitle : TIMING.itemsAfterTitle);
  items.forEach((el, i) => revealItem(el, start + i * TIMING.itemStagger));
  return start + items.length * TIMING.itemStagger + 640;
}
