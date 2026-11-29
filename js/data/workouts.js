// Ausdauer-Einheiten nach bekannten, untersuchten Methoden.
// Intensitäten als Stufen; die App rechnet sie in Watt (FTP), Puls (Zonen) und RPE um.
// Schritt: [Minuten, Stufe, Beschriftung] oder { rep, items: [...] } für Wiederholungen.

export const LEVELS = {
  z1: { label: 'locker', ftp: [0.45, 0.55], hr: [1, 1], rpe: '1–2' },
  z2: { label: 'Zone 2', ftp: [0.56, 0.75], hr: [2, 2], rpe: '2–3' },
  tempo: { label: 'Tempo', ftp: [0.76, 0.87], hr: [3, 3], rpe: '4–5' },
  sst: { label: 'Sweet Spot', ftp: [0.88, 0.94], hr: [3, 4], rpe: '5–6' },
  thr: { label: 'Schwelle', ftp: [0.95, 1.0], hr: [4, 4], rpe: '6–7' },
  sub: { label: 'knapp unter Schwelle', ftp: [0.9, 0.95], hr: [4, 4], rpe: '6' },
  hard: { label: 'hart, gleichmäßig', ftp: [1.0, 1.05], hr: [4, 5], rpe: '7–8' },
  vo2: { label: 'VO2max', ftp: [1.06, 1.2], hr: [5, 5], rpe: '8–9' },
  max: { label: 'maximal', ftp: [1.5, null], hr: null, rpe: '10' },
};

export const CATS = {
  zone2: 'Zone 2',
  schwelle: 'Schwelle',
  vo2: 'VO2max',
  sprint: 'Sprint',
  locker: 'Erholung',
};

const warm = (m = 10) => [m, 'z2', 'Einfahren, ansteigend'];
const cool = (m = 5) => [m, 'z1', 'Ausfahren'];

export const WORKOUTS = [
  // ---------- Zone 2 / Grundlage
  { id: 'z2-45', cat: 'zone2', name: 'Zone 2 kompakt', steps: [[45, 'z2', 'gleichmäßig in Zone 2']],
    why: 'Grundlagenausdauer: Mitochondrien, Fettstoffwechsel, Kapillarisierung. Bei 80/20 der größte Teil deines Ausdauertrainings.',
    tip: 'Du solltest dich noch in ganzen Sätzen unterhalten können. Der Puls darf nicht in Zone 3 driften.', refs: ['seiler2010'] },
  { id: 'z2-75', cat: 'zone2', name: 'Zone 2 lang', steps: [[75, 'z2', 'gleichmäßig in Zone 2']],
    why: 'Längere Grundlage bringt mehr Reiz für die aerobe Basis als kurze Einheiten.', tip: 'Auf dem Indoor-Rad mit Film oder Podcast. Trinken nicht vergessen.', refs: ['seiler2010'] },
  { id: 'z2-120', cat: 'zone2', name: 'Lange Grundlage (Wochenende)', steps: [[120, 'z2', 'ruhig in Zone 2, Hügel nicht hochdrücken']],
    why: 'Klassische lange Einheit, ideal draußen auf dem Rennrad.', tip: 'Ab etwa 90 Minuten Kohlenhydrate mitnehmen (30–60 g pro Stunde).', refs: ['seiler2010'] },
  { id: 'z1-30', cat: 'locker', name: 'Lockere Erholung', steps: [[30, 'z1', 'ganz locker']],
    why: 'Aktive Erholung nach harten Tagen oder bei gelber/roter Tagesform.', tip: 'Lieber zu leicht als zu schwer.', refs: [] },

  // ---------- Schwelle
  { id: 'thr-3x8', cat: 'schwelle', name: 'Schwelle kurz 3 × 8 min', steps: [warm(10), { rep: 3, items: [[8, 'thr', 'an der Schwelle'], [3, 'z1', 'locker']] }, cool(5)],
    why: 'Hebt die Leistung an der Schwelle (FTP). Kompakt, wenn wenig Zeit ist.', tip: 'Gleichmäßig fahren, das letzte Intervall soll genauso stark sein wie das erste.', refs: ['coggan2010'] },
  { id: 'sst-3x12', cat: 'schwelle', name: 'Sweet Spot 3 × 12 min', steps: [warm(10), { rep: 3, items: [[12, 'sst', 'Sweet Spot'], [3, 'z1', 'locker']] }, cool(5)],
    why: 'Viel Arbeitszeit knapp unter der Schwelle bei überschaubarer Ermüdung.', tip: 'Fühlt sich „angenehm hart“ an. Wenn das gut geht, nächstes Mal 3 × 15 min.', refs: ['coggan2010'] },
  { id: 'thr-2x20', cat: 'schwelle', name: 'Schwelle 2 × 20 min', steps: [warm(15), { rep: 2, items: [[20, 'thr', 'an der Schwelle'], [5, 'z1', 'locker']] }, cool(5)],
    why: 'Der Klassiker für die FTP: lange Zeit an der Schwelle.', tip: 'Starte bei 95 % FTP und steigere erst in der zweiten Hälfte.', refs: ['coggan2010'] },
  { id: 'thr-norw', cat: 'schwelle', name: 'Schwellenintervalle 5 × 6 min (norwegisch)', steps: [warm(12), { rep: 5, items: [[6, 'sub', 'knapp unter der Schwelle'], [1, 'z1', 'kurz locker']] }, cool(8)],
    why: 'Viel Zeit knapp unter der Schwelle mit kurzen Pausen. Kontrolliert hart, gut erholbar, deshalb auch zweimal pro Woche möglich.', tip: 'Bewusst nicht ausbelasten: Am Ende solltest du noch ein Intervall mehr schaffen können.', refs: [] },

  // ---------- VO2max
  { id: 'vo2-4x4', cat: 'vo2', name: 'VO2max 4 × 4 min', steps: [warm(10), { rep: 4, items: [[4, 'vo2', '90–95 % HFmax'], [3, 'z2', 'aktive Pause']] }, cool(5)],
    why: 'Die norwegische 4 × 4-Methode verbesserte die VO2max in der Studie deutlich stärker als moderates Dauertraining.', tip: 'Die ersten 1–2 Minuten bis der Puls oben ist, dann halten. Bei Lauf oder Stepper gut am Puls zu steuern.', refs: ['helgerud2007'] },
  { id: 'vo2-30-15', cat: 'vo2', name: 'Kurzintervalle 3 × 13 × 30/15 s', steps: [warm(10), { rep: 3, items: [{ rep: 13, items: [[0.5, 'vo2', '30 s hart'], [0.25, 'z1', '15 s locker']] }, [3, 'z1', 'Serienpause']] }, cool(5)],
    why: 'Bei Radfahrern brachten kurze 30/15-Intervalle bei gleichem Aufwand mehr als lange Intervalle, weil du länger nahe der VO2max bleibst.', tip: 'Ideal auf dem Indoor-Rad mit Watt. Die 30 s etwa 115–120 % FTP, nicht voll sprinten.', refs: ['ronnestad2015'] },
  { id: 'vo2-5x3', cat: 'vo2', name: 'VO2max kurz 5 × 3 min', steps: [warm(8), { rep: 5, items: [[3, 'vo2', 'VO2max'], [2, 'z1', 'locker']] }, cool(5)],
    why: 'VO2max-Reiz mit wenig Zeitbedarf.', tip: 'Wenn 5 × 3 gut geht, auf 6 × 3 oder 4 × 4 wechseln.', refs: ['coggan2010'] },
  { id: 'vo2-4x8', cat: 'vo2', name: 'Lange Intervalle 4 × 8 min', steps: [warm(12), { rep: 4, items: [[8, 'hard', 'hart, aber gleichmäßig'], [2, 'z1', 'locker']] }, cool(6)],
    why: 'In der Studie mit Freizeitsportlern verbesserten 4 × 8 min die Leistung stärker als 4 × 4 min oder 4 × 16 min.', tip: 'Gleichmäßig über alle vier Intervalle verteilen, nicht im ersten verschießen.', refs: ['seiler2013'] },

  // ---------- Sprint / anaerob
  { id: 'tabata', cat: 'sprint', name: 'Tabata 8 × 20/10 s', steps: [warm(10), { rep: 8, items: [[1 / 3, 'max', '20 s maximal'], [1 / 6, 'z1', '10 s Pause']] }, cool(8)],
    why: 'Im Original verbesserte es VO2max und anaerobe Kapazität. Sehr hart, sehr kurz.', tip: 'Am besten auf Indoor-Rad, Assault Runner oder Ruderergometer. Beim Laufen draußen nur bergauf.', refs: ['tabata1996'] },
  { id: 'sit-6x30', cat: 'sprint', name: 'Sprintintervalle 6 × 30 s', steps: [warm(10), { rep: 6, items: [[0.5, 'max', '30 s maximal'], [4, 'z1', 'ganz locker']] }, cool(5)],
    why: 'Wenige Minuten Sprintarbeit brachten in der Studie ähnliche Anpassungen wie deutlich längeres Dauertraining.', tip: 'Wirklich maximal, dafür lange Pausen. Auf dem Assault Runner besonders gut, weil du sofort beschleunigen kannst. Nicht vor schweren Beintagen.', refs: ['gibala2006'] },
];

const flat = (steps) => steps.flatMap((s) => (Array.isArray(s) ? [s] : Array.from({ length: s.rep }, () => flat(s.items)).flat()));
export const totalMin = (w) => Math.round(flat(w.steps).reduce((a, s) => a + s[0], 0));
export const hardMin = (w) => Math.round(flat(w.steps).filter((s) => !['z1', 'z2'].includes(s[1])).reduce((a, s) => a + s[0], 0) * 10) / 10;
