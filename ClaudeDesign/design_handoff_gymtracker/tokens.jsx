// tokens.jsx — design tokens, sample data, parser, icons
// Dark mode only. Apple-like type, modified Material elevation.

const GT_TOKENS = {
  bg0: '#121212',
  bg1: '#1E1E1E',
  bg2: '#232323',
  bg3: '#2C2C2E',
  text: '#FFFFFF',
  text2: '#E0E0E0',
  text3: '#A1A1A6',
  text4: '#6C6C70',
  sep: '#38383A',
  bord: '#3D3D3F',
  bordHov: '#48484A',
  // accent palettes — keyed by name. Tweak picks the key.
  accents: {
    purple: { primary: '#A78BFA', hover: '#B99DFB', pressed: '#9570F9', soft: 'rgba(167,139,250,0.18)' },
    green:  { primary: '#30D158', hover: '#4BDB73', pressed: '#26B048', soft: 'rgba(48,209,88,0.18)' },
    orange: { primary: '#FF9F0A', hover: '#FFB23A', pressed: '#E68C00', soft: 'rgba(255,159,10,0.18)' },
    blue:   { primary: '#0A84FF', hover: '#3A9BFF', pressed: '#0066CC', soft: 'rgba(10,132,255,0.18)' },
  },
  success: '#30D158',
  warning: '#FF9F0A',
  error:   '#FF453A',
  font: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  mono: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
};

// ─── Sample workouts (built from the user's coach message) ────────────────
const GT_SAMPLE_WORKOUTS = [
  {
    id: 'd22',
    day: 22,
    title: 'Press Militar Max + Rings + Dips',
    sourceText: `DÍA 22 — Press Militar Max + Rings + Dips

🔥 Entrada (3 rondas / 10 min)
• Abs con pelota ×8
• Landmine Core ×12
• Handstands → 3–8

⚡ Potencia (3 rondas / 10 min max)
• Smash pelota → 6 @9 kg
• Kneeling Jumps → 3–4

🏋️ Principal
• Press Militar → 10x1
• Buscar máximo
• Inicio → 30 kg
• Subir gradual

➕ Complementarios
• Dominadas en anillas → 3x12 objetivo
• Fondos con peso → 20–25 kg / 10x3–5`,
    sections: [
      { id: 's1', name: 'Entrada', kind: 'warmup', rounds: 3, time: 10, exercises: [
        { id: 'e1', name: 'Abs con pelota', target: '×8', sets: 3, reps: 8, weight: 0 },
        { id: 'e2', name: 'Landmine Core', target: '×12', sets: 3, reps: 12, weight: 10 },
        { id: 'e3', name: 'Handstands', target: '3–8', sets: 3, reps: 5, weight: 0, bw: true },
      ]},
      { id: 's2', name: 'Potencia', kind: 'power', rounds: 3, time: 10, exercises: [
        { id: 'e4', name: 'Smash pelota', target: '6 @ 9 kg', sets: 3, reps: 6, weight: 9 },
        { id: 'e5', name: 'Kneeling Jumps', target: '3–4', sets: 3, reps: 4, weight: 0, bw: true },
      ]},
      { id: 's3', name: 'Principal', kind: 'main', notes: 'Buscar máximo · Inicio 30 kg · Subir gradual', exercises: [
        { id: 'e6', name: 'Press Militar', target: '10 × 1', sets: 10, reps: 1, weight: 30, ramping: true },
      ]},
      { id: 's4', name: 'Complementarios', kind: 'aux', exercises: [
        { id: 'e7', name: 'Dominadas en anillas', target: '3 × 12', sets: 3, reps: 12, weight: 0, bw: true },
        { id: 'e8', name: 'Fondos con peso', target: '10 × 3–5', sets: 10, reps: 4, weight: 22.5 },
      ]},
    ],
    estMin: 75,
    lastDone: '2026-05-02',
    timesDone: 1,
  },
  {
    id: 'd19',
    day: 19,
    title: 'Sentadilla Heavy + Pull',
    sections: [
      { id: 's1', name: 'Entrada', kind: 'warmup', rounds: 2, time: 8, exercises: [
        { id: 'e1', name: 'Movilidad cadera', target: '×10', sets: 2, reps: 10, weight: 0 },
        { id: 'e2', name: 'Goblet squat', target: '×8 @ 12 kg', sets: 2, reps: 8, weight: 12 },
      ]},
      { id: 's2', name: 'Principal', kind: 'main', exercises: [
        { id: 'e3', name: 'Back Squat', target: '5 × 5 @ 80 kg', sets: 5, reps: 5, weight: 80 },
      ]},
      { id: 's3', name: 'Complementarios', kind: 'aux', exercises: [
        { id: 'e4', name: 'Remo con barra', target: '4 × 8 @ 50 kg', sets: 4, reps: 8, weight: 50 },
        { id: 'e5', name: 'Curl martillo', target: '3 × 12 @ 14 kg', sets: 3, reps: 12, weight: 14 },
      ]},
    ],
    estMin: 60,
    lastDone: '2026-04-30',
    timesDone: 4,
  },
  {
    id: 'd16',
    day: 16,
    title: 'Bench + Row + Carry',
    sections: [
      { id: 's1', name: 'Entrada', kind: 'warmup', rounds: 2, time: 6, exercises: [
        { id: 'e1', name: 'Band pull-aparts', target: '×15', sets: 2, reps: 15, weight: 0 },
        { id: 'e2', name: 'Push-ups', target: '×10', sets: 2, reps: 10, weight: 0, bw: true },
      ]},
      { id: 's2', name: 'Principal', kind: 'main', exercises: [
        { id: 'e3', name: 'Press Banca', target: '5 × 5 @ 70 kg', sets: 5, reps: 5, weight: 70 },
        { id: 'e4', name: 'Remo Pendlay', target: '4 × 6 @ 55 kg', sets: 4, reps: 6, weight: 55 },
      ]},
      { id: 's3', name: 'Complementarios', kind: 'aux', exercises: [
        { id: 'e5', name: 'Farmer carry', target: '4 × 30 m @ 24 kg', sets: 4, reps: 1, weight: 24 },
      ]},
    ],
    estMin: 50,
    lastDone: '2026-04-26',
    timesDone: 3,
  },
];

// ─── History (past sessions) — used for charts ────────────────────────────
const GT_HISTORY = [
  { id: 'h1', workoutId: 'd22', date: '2026-05-02', durationMin: 78, volume: 4250, prs: 1, prExercise: 'Press Militar', prValue: '52 kg' },
  { id: 'h2', workoutId: 'd19', date: '2026-04-30', durationMin: 62, volume: 6800, prs: 0 },
  { id: 'h3', workoutId: 'd16', date: '2026-04-26', durationMin: 48, volume: 5100, prs: 0 },
  { id: 'h4', workoutId: 'd19', date: '2026-04-23', durationMin: 58, volume: 6500, prs: 1, prExercise: 'Back Squat', prValue: '80 kg × 5' },
  { id: 'h5', workoutId: 'd16', date: '2026-04-19', durationMin: 50, volume: 4900, prs: 0 },
  { id: 'h6', workoutId: 'd19', date: '2026-04-16', durationMin: 55, volume: 6200, prs: 0 },
  { id: 'h7', workoutId: 'd16', date: '2026-04-12', durationMin: 47, volume: 4700, prs: 1, prExercise: 'Press Banca', prValue: '70 kg × 5' },
  { id: 'h8', workoutId: 'd19', date: '2026-04-09', durationMin: 60, volume: 5950, prs: 0 },
];

// PR history for Press Militar (one of the marquee charts)
const GT_PR_PRESS = [
  { date: '02-04', est1rm: 38 },
  { date: '02-18', est1rm: 41 },
  { date: '03-04', est1rm: 42 },
  { date: '03-18', est1rm: 45 },
  { date: '04-01', est1rm: 47 },
  { date: '04-15', est1rm: 49 },
  { date: '04-29', est1rm: 50 },
  { date: '05-02', est1rm: 52 },
];

// Weekly volume (last 8 weeks, kg)
const GT_WEEKLY_VOLUME = [
  { w: 'W1', v: 12400 },
  { w: 'W2', v: 14100 },
  { w: 'W3', v: 13200 },
  { w: 'W4', v: 15800 },
  { w: 'W5', v: 14600 },
  { w: 'W6', v: 16200 },
  { w: 'W7', v: 17100 },
  { w: 'W8', v: 18450 },
];

// ─── Parser — turns coach WhatsApp text into sections/exercises ───────────
function parseCoachMessage(text) {
  if (!text || !text.trim()) return null;
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  let title = '';
  let day = null;
  const sections = [];
  let current = null;
  const sectionRe = /^[^\w]*(entrada|warmup|warm|potencia|power|principal|main|complementario|complementarios|aux|accessory|extra)\b/i;
  const titleRe = /^d[ií]a\s*(\d+)\s*[—\-:]\s*(.+)$/i;

  for (const raw of lines) {
    const titleM = raw.match(titleRe);
    if (titleM) { day = +titleM[1]; title = titleM[2]; continue; }
    if (sectionRe.test(raw)) {
      const name = raw.replace(/^[^\w]+/, '').replace(/\(.*$/, '').trim();
      const meta = raw.match(/(\d+)\s*rondas?/i);
      const time = raw.match(/(\d+)\s*min/i);
      current = { id: 's' + sections.length, name, exercises: [], rounds: meta ? +meta[1] : null, time: time ? +time[1] : null };
      sections.push(current);
      continue;
    }
    // exercise line
    if (/^[•·\-*]/.test(raw) && current) {
      const cleaned = raw.replace(/^[•·\-*]\s*/, '');
      const [namePart, ...rest] = cleaned.split(/→|->|:/);
      const target = rest.join(' ').trim() || cleaned;
      current.exercises.push({
        id: 'e' + Math.random().toString(36).slice(2, 7),
        name: namePart.trim(),
        target: rest.length ? target : '',
      });
    }
  }
  return { title: title || 'New workout', day, sections };
}

// ─── Tiny SVG icons (24px outline) ────────────────────────────────────────
const I = {
  plus: (p={}) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" {...p}><path d="M12 5v14M5 12h14"/></svg>,
  check: (p={}) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" {...p}><polyline points="20 6 9 17 4 12"/></svg>,
  chev: (p={}) => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...p}><polyline points="9 18 15 12 9 6"/></svg>,
  chevL: (p={}) => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...p}><polyline points="15 18 9 12 15 6"/></svg>,
  close: (p={}) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" {...p}><path d="M6 6l12 12M6 18L18 6"/></svg>,
  flame: (p={}) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" {...p}><path d="M12 22a7 7 0 0 0 7-7c0-3-2-5-3.5-7-1-1.3-1.5-2.8-1.5-5 0 0-4 2-4 7 0 0-2-1-3-3-2 3-2 5-2 8a7 7 0 0 0 7 7z"/></svg>,
  bolt: (p={}) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" {...p}><polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2"/></svg>,
  dumb: (p={}) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M6 6v12M3 9v6M18 6v12M21 9v6M6 12h12"/></svg>,
  plusFill: (p={}) => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" {...p}><circle cx="12" cy="12" r="10" opacity="0.18"/><path d="M12 7v10M7 12h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none"/></svg>,
  home: (p={}) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M3 12l9-9 9 9"/><path d="M5 10v10h14V10"/></svg>,
  history: (p={}) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M3 12a9 9 0 1 0 3-6.7"/><polyline points="3 4 3 10 9 10"/><polyline points="12 7 12 12 15 14"/></svg>,
  spark: (p={}) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M3 17l6-6 4 4 8-8"/><polyline points="14 7 21 7 21 14"/></svg>,
  pencil: (p={}) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/></svg>,
  upload: (p={}) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>,
  pause: (p={}) => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" {...p}><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>,
  play: (p={}) => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" {...p}><polygon points="6 4 20 12 6 20 6 4"/></svg>,
  trophy: (p={}) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 1 1-10 0V4z"/><path d="M17 4h3v3a3 3 0 0 1-3 3M7 4H4v3a3 3 0 0 0 3 3"/></svg>,
};

// ─── Helpers ──────────────────────────────────────────────────────────────
function flatExercises(workout) {
  return workout.sections.flatMap(s => s.exercises.map(e => ({ ...e, sectionName: s.name, sectionKind: s.kind })));
}
function totalSets(workout) { return flatExercises(workout).reduce((a, e) => a + (e.sets || 0), 0); }
function totalExercises(workout) { return flatExercises(workout).length; }
function fmtDate(iso) {
  const d = new Date(iso);
  const today = new Date('2026-05-07');
  const days = Math.round((today - d) / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  if (days < 14) return '1w ago';
  return `${Math.floor(days/7)}w ago`;
}
function sectionIcon(kind) {
  if (kind === 'warmup') return I.flame;
  if (kind === 'power') return I.bolt;
  if (kind === 'main') return I.dumb;
  return I.plusFill;
}
function sectionEmoji(kind) {
  if (kind === 'warmup') return '🔥';
  if (kind === 'power') return '⚡';
  if (kind === 'main') return '🏋️';
  return '➕';
}

Object.assign(window, {
  GT_TOKENS, GT_SAMPLE_WORKOUTS, GT_HISTORY, GT_PR_PRESS, GT_WEEKLY_VOLUME,
  parseCoachMessage, I, flatExercises, totalSets, totalExercises, fmtDate, sectionIcon, sectionEmoji,
});
