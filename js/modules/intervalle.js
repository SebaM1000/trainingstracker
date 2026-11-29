// Trainingsvorschläge für Ausdauer: Zone 2, Schwelle, VO2max, Sprint – gefiltert nach Gerät und Zeit,
// mit Zielwerten aus deiner FTP bzw. deinen Pulszonen und einer Empfehlung aus Tagesform und 80/20.
import { h, card, sheet, fmt } from '../core/ui.js';
import { WORKOUTS, LEVELS, CATS, totalMin, hardMin } from '../data/workouts.js';
import { hrZones, distribution, SPORTS } from '../science/endurance.js';
import { assess } from '../science/readiness.js';
import { REFS } from '../science/references.js';
import { ymd, addDays } from '../core/dates.js';

const GERAETE = { indoorrad: 'Indoor-Rad', rad: 'Rennrad', laufen: 'Laufen', assault: 'Assault Runner', rudern: 'Rudern', stepper: 'Stepper' };

// Gerätehinweise
const GERAET_TIPP = {
  assault: 'Assault Runner: Das Band läuft nur durch dich und reagiert sofort aufs Tempo. Bei gleicher Geschwindigkeit ist es anstrengender als normales Laufen, deshalb nach Puls und RPE steuern, nicht nach km/h. Ideal für Sprints und kurze Intervalle: Du beschleunigst und bremst ohne Knopfdruck. Für lange Zone-2-Einheiten ist es eher zäh.',
  rudern: 'Rudern: Deine FTP gilt fürs Rad, deshalb hier nach Puls und RPE steuern.',
  stepper: 'Stepper: nach Puls und RPE steuern.',
};
const ZEIT = { kurz: 'bis 45 min', mittel: '45–75 min', lang: 'über 75 min' };
const ui = { geraet: null, zeit: null, cat: null };

const num = (v) => (v === '' || v === null || v === undefined ? null : Number(v));
const fmtDur = (m) => (m >= 1 ? `${fmt(m, m % 1 ? 1 : 0)} min` : `${Math.round(m * 60)} s`);

// Zielwert für eine Stufe auf einem Gerät
function target(p, lvlKey, geraet) {
  const L = LEVELS[lvlKey];
  const ftp = num(p.physio.ftp);
  const parts = [];
  if ((geraet === 'indoorrad' || geraet === 'rad') && ftp && L.ftp) {
    const [lo, hi] = L.ftp;
    parts.push(hi ? `${Math.round(ftp * lo)}–${Math.round(ftp * hi)} W` : `über ${Math.round(ftp * lo)} W`);
  }
  const z = hrZones(p);
  if (z && L.hr) {
    const b = z.bounds;
    const lo = b[L.hr[0] - 1];
    const hi = L.hr[1] === 5 ? z.top : b[L.hr[1]] - 1;
    parts.push(L.hr[0] === 1 || !lo ? `unter ${hi + 1} bpm` : `${lo}–${hi} bpm`);
  }
  parts.push(`RPE ${L.rpe}`);
  return parts.join(' | ');
}

// Empfehlung aus Tagesform und Intensitätsverteilung der letzten 7 Tage
export function recommendation(p) {
  const level = assess(p).level;
  if (level === 'rot') return { cat: 'locker', text: 'Tagesform rot: heute nur locker (Erholung) oder ganz frei.' };
  const since = ymd(addDays(new Date(), -7));
  const ses = p.sessions.filter((s) => s.type === 'ausdauer' && s.date >= since && SPORTS[s.sport]?.endurance);
  const d = ses.reduce((a, s) => { const x = distribution(p, s); a.low += x.low; a.mid += x.mid; a.high += x.high; return a; }, { low: 0, mid: 0, high: 0 });
  const tot = d.low + d.mid + d.high;
  const hardShare = tot ? (d.mid + d.high) / tot : 0;
  const hardCount = ses.filter((s) => { const x = distribution(p, s); return x.mid + x.high > 0; }).length;
  if (level === 'gelb') return { cat: 'zone2', text: 'Tagesform gelb: Zone 2 ist heute die sichere Wahl. Intervalle lieber an einem grünen Tag.' };
  if (tot && hardShare > 0.25) return { cat: 'zone2', text: `In den letzten 7 Tagen waren ${Math.round(hardShare * 100)} % deiner Ausdauerzeit intensiv. Für 80/20 heute Zone 2.` };
  if (hardCount === 0) return { cat: 'vo2', text: 'Diese Woche noch keine intensive Ausdauereinheit und die Tagesform passt: Zeit für VO2max oder Schwelle.' };
  if (hardCount === 1) return { cat: 'schwelle', text: 'Eine harte Einheit hast du diese Woche schon. Eine zweite (Schwelle oder VO2max) passt, danach wieder Zone 2.' };
  return { cat: 'zone2', text: 'Zwei harte Einheiten diese Woche sind genug. Heute Zone 2.' };
}

function stepRows(p, steps, geraet, depth = 0) {
  return steps.map((s) => {
    if (Array.isArray(s)) {
      const [m, lvl, label] = s;
      return h('div', { class: `wo-step lvl-${lvl}` }, h('span', { class: 'wo-dur' }, fmtDur(m)),
        h('span', {}, h('strong', {}, label), h('span', { class: 'muted small block' }, target(p, lvl, geraet))));
    }
    return h('div', { class: 'wo-rep' }, h('div', { class: 'wo-rep-head' }, `${s.rep} ×`), ...stepRows(p, s.items, geraet, depth + 1));
  });
}

function detailSheet(ctx, w, geraet, onUse) {
  const p = ctx.store.profile();
  const ftpMissing = (geraet === 'indoorrad' || geraet === 'rad') && !num(p.physio.ftp);
  sheet(w.name, h('div', {},
    h('p', { class: 'muted small' }, `${totalMin(w)} min gesamt, davon ${fmt(hardMin(w), 1)} min intensiv | ${GERAETE[geraet]}`),
    h('div', { class: 'wo-steps' }, ...stepRows(p, w.steps, geraet)),
    ftpMissing ? h('p', { class: 'muted small' }, 'Trag im Profil deine FTP ein, dann stehen hier auch Wattwerte.') : null,
    GERAET_TIPP[geraet] ? h('p', { class: 'small' }, GERAET_TIPP[geraet]) : null,
    h('h3', { class: 'card-title' }, 'Warum'), h('p', { class: 'small' }, w.why),
    h('h3', { class: 'card-title' }, 'Tipp'), h('p', { class: 'small' }, w.tip),
    w.refs.length ? h('p', { class: 'muted small' }, 'Quelle: ', w.refs.map((r) => REFS[r]?.cite).filter(Boolean).join(' ')) : null),
  [{ label: 'Als Einheit vormerken', kind: 'primary', onClick: () => onUse(w, geraet) }]);
}

export function suggestionsCard(ctx, onUse) {
  const p = ctx.store.profile();
  const rec = recommendation(p);
  if (!ui.geraet) {
    const last = [...p.sessions].reverse().find((s) => s.type === 'ausdauer' && GERAETE[s.sport]);
    ui.geraet = last ? last.sport : 'indoorrad';
  }
  if (!ui.cat) ui.cat = rec.cat;
  const box = h('div', {});
  const chips = (obj, key, allowNone) => h('div', { class: 'chips scroll' }, Object.entries(obj).map(([k, v]) =>
    h('button', { type: 'button', class: `chip ${ui[key] === k ? 'active' : ''}`, onclick: () => { ui[key] = allowNone && ui[key] === k ? null : k; draw(); } }, v)));
  const draw = () => {
    const list = WORKOUTS.filter((w) => {
      const t = totalMin(w);
      if (ui.cat && w.cat !== ui.cat) return false;
      if (ui.zeit === 'kurz' && t > 45) return false;
      if (ui.zeit === 'mittel' && (t <= 45 || t > 75)) return false;
      if (ui.zeit === 'lang' && t <= 75) return false;
      return true;
    }).sort((a, b) => totalMin(a) - totalMin(b));
    box.replaceChildren(
      chips(GERAETE, 'geraet', false),
      chips(CATS, 'cat', true),
      chips(ZEIT, 'zeit', true),
      ...(list.length ? list.map((w) => h('button', { class: 'list-item', onclick: () => detailSheet(ctx, w, ui.geraet, onUse) },
        h('span', {}, h('strong', {}, w.name), h('span', { class: 'muted small block' }, `${CATS[w.cat]}${w.cat === rec.cat ? ', empfohlen' : ''}`)),
        h('span', { class: 'muted small' }, `${totalMin(w)} min`))) : [h('p', { class: 'muted small' }, 'Für diese Auswahl gibt es keinen Vorschlag. Ändere Zeit oder Ziel.')]));
  };
  draw();
  return card('Trainingsvorschläge',
    h('div', { class: `tf-advice rec-${rec.cat}` }, h('p', { class: 'small' }, rec.text)),
    box);
}
