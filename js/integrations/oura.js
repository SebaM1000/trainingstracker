// Oura-Ring – vorbereitet, noch nicht in der Oberfläche (feature 'oura' in js/core/edition.js).
//
// Ziel: Oura-Werte in dieselbe Form bringen wie die Garmin-Erholungswerte (profile.wellness[datum]),
// damit Tagesform-Ampel, Erholungsverläufe und Trainingsanpassung ohne weitere Änderungen funktionieren:
//   { hrv, rhr, sleepH, sleepScore, readiness, readinessLevel, bbHigh, stress, steps }
//
// Datenquellen der Oura API v2 (je Tag):
//   daily_readiness  -> score                                   => readiness
//   daily_sleep      -> score                                   => sleepScore
//   sleep (Perioden) -> average_hrv, lowest_heart_rate,
//                       total_sleep_duration (Sekunden)          => hrv, rhr, sleepH  (Hauptschlaf: type 'long_sleep')
//   daily_activity   -> steps                                   => steps
// Body Battery und Stress gibt es bei Oura nicht in gleicher Form; sie bleiben leer.
//
// Offen für die spätere Anbindung: Zugang (OAuth bzw. Schlüssel) und Transport. Naheliegend ist derselbe
// Weg wie bei Garmin: ein kleines Programm am Rechner holt die Daten und legt sie in ein privates
// GitHub-Repository, aus dem die App sie liest (js/core/garminRemote.js als Vorlage).

const num = (v) => (v === '' || v === null || v === undefined || Number.isNaN(Number(v)) ? null : Number(v));

// Erwartet: { readiness: [...], sleepDaily: [...], sleep: [...], activity: [...] } wie von der API (Feld data)
export function wellnessFromOura({ readiness = [], sleepDaily = [], sleep = [], activity = [] } = {}) {
  const out = {};
  const day = (d) => (out[d] = out[d] || { hrv: null, rhr: null, sleepH: null, sleepScore: null, readiness: null, readinessLevel: null, bbHigh: null, stress: null, steps: null });
  for (const r of readiness) if (r.day) day(r.day).readiness = num(r.score);
  for (const s of sleepDaily) if (s.day) day(s.day).sleepScore = num(s.score);
  for (const s of sleep) {
    if (!s.day || (s.type && s.type !== 'long_sleep')) continue;
    const t = day(s.day);
    t.hrv = num(s.average_hrv);
    t.rhr = num(s.lowest_heart_rate);
    t.sleepH = s.total_sleep_duration ? Math.round((s.total_sleep_duration / 3600) * 100) / 100 : null;
  }
  for (const a of activity) if (a.day) day(a.day).steps = num(a.steps);
  return out;
}
