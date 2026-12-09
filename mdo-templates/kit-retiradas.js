// Placas que salieron del kit 4.4 el 09/12/2026 porque eran copias idénticas de otra
// (Juan: «eliminá lo idéntico»). Sólo cambiaba el id: el diseño y el texto de ejemplo eran
// los mismos, aunque el nombre prometiera una variante («en papel», «minimal», «navy»).
// Las que repiten el diseño con otro texto de ejemplo (po-24 = po-26 …) quedan en el kit.
//
//   id retirado → la placa idéntica que queda
//
// Lo leen render.html (para que el id no caiga en el componente del catálogo viejo, que es
// otro diseño), scripts/render.js (renderiza la que queda, que es la misma placa) y
// scripts/grupos-kit.js (el historial cuenta el id retirado como la placa que queda).
const KIT_RETIRADAS = {
  'sq-01b': 'sq-01',
  'sq-03b': 'sq-03',
  'sq-03c': 'sq-03',
  'po-13e': 'po-13d',
  'po-27': 'po-21',
  'po-29': 'po-21',
  'sq-12c': 'sq-12',
  'po-05b': 'po-05',
  'st-09b': 'st-09',
  'sq-02c': 'sq-02',
  'st-08b': 'st-08',
  'st-08c': 'st-08',
};

if (typeof module !== 'undefined' && module.exports) module.exports = KIT_RETIRADAS;
else window.KIT_RETIRADAS = KIT_RETIRADAS;
