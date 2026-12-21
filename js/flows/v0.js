// VERSIONE 0: la v1.1 con l'header col logo "Immobiliare.it Mutui" sopra la barra di avanzamento
// (Figma 15739:210539 e riga "V1 - Header con logo" 15746:52491), per rendere riconoscibile il funnel.
// Da fermo l'header non ha separatore; appena la pagina scorre compare una riga con ombra leggera.
// Tutto il resto è identico alla v1.1. Stili in css/v0.css, confinati sotto html[data-variant="v0"].
// Link: .../v0/ (pagina v0/index.html) oppure ?v=v0

import { v1Steps as steps } from './base.js';

export default { id: 'v0', name: 'V0 (header con logo)', titleEffect: 'block', headerLogo: true, steps };
