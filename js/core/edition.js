// Ausgaben der App. Dieselbe App, aber je nach Startadresse mit anderem Funktionsumfang.
// Standard: alles inkl. Garmin. Laura (/laura/): Training, Belastung und Ernährung, ohne Garmin.
// Die Ausgabe wird in der jeweiligen index.html über window.TT_EDITION gesetzt.

const EDITIONS = {
  standard: {
    key: 'standard',
    features: { garmin: true, oura: false },
  },
  laura: {
    key: 'laura',
    features: {
      garmin: false,
      // Oura-Ring: vorbereitet (js/integrations/oura.js), aber noch nicht in der Oberfläche
      oura: false,
    },
    defaultName: 'Laura',
    brand: 'Lauras Trainingsapp',
    credit: 'von Coach Sebär',
    // Module, die es in dieser Ausgabe gar nicht gibt (auch nicht im Profil zum Einschalten)
    hiddenModules: ['garmin', 'tagesform'],
  },
};

export const EDITION = EDITIONS[(typeof window !== 'undefined' && window.TT_EDITION) || 'standard'] || EDITIONS.standard;
export const feature = (k) => EDITION.features[k] === true;
export const moduleHidden = (id) => (EDITION.hiddenModules || []).includes(id);
