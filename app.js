/**
 * KeysPulse — Motor Pedagógico, Sintetizador Web Audio, Visualizador Dual y Roadmap 30 Días
 */

// ==================== CATÁLOGO MAESTRO DE 88 TECLAS (A0 a C8) Y PERFILES (29, 37, 49, 61, 76, 88) ====================
const PC_SHORTCUTS = {
  C3: 'z', D3: 'x', E3: 'c', F3: 'v', G3: 'b', A3: 'n', B3: 'm',
  C4: 'a', 'C#4': 'w', D4: 's', 'D#4': 'e', E4: 'd', F4: 'f', 'F#4': 't', G4: 'g', 'G#4': 'y', A4: 'h', 'A#4': 'u', B4: 'j',
  C5: 'k', 'C#5': 'o', D5: 'l', 'D#5': 'p', E5: ';'
};

const PITCH_CLASS_META = [
  { p: 'C', sol: 'Do', black: false, diatonic: 0 },
  { p: 'C#', sol: 'Do#', black: true, diatonic: 0 },
  { p: 'D', sol: 'Re', black: false, diatonic: 1 },
  { p: 'D#', sol: 'Re#', black: true, diatonic: 1 },
  { p: 'E', sol: 'Mi', black: false, diatonic: 2 },
  { p: 'F', sol: 'Fa', black: false, diatonic: 3 },
  { p: 'F#', sol: 'Fa#', black: true, diatonic: 3 },
  { p: 'G', sol: 'Sol', black: false, diatonic: 4 },
  { p: 'G#', sol: 'Sol#', black: true, diatonic: 4 },
  { p: 'A', sol: 'La', black: false, diatonic: 5 },
  { p: 'A#', sol: 'La#', black: true, diatonic: 5 },
  { p: 'B', sol: 'Si', black: false, diatonic: 6 }
];

// Generación de las 88 teclas estándar de piano (MIDI 21 = A0 hasta MIDI 108 = C8)
const ALL_PIANO_NOTES = [];
for (let midi = 21; midi <= 108; midi++) {
  const octave = Math.floor(midi / 12) - 1;
  const meta = PITCH_CLASS_META[midi % 12];
  const id = `${meta.p}${octave}`;
  const freq = Number((440 * Math.pow(2, (midi - 69) / 12)).toFixed(2));
  const staffPos = (octave - 4) * 7 + meta.diatonic;
  ALL_PIANO_NOTES.push({
    id,
    midi,
    freq,
    name: id,
    solfege: meta.sol,
    isBlack: meta.black,
    key: PC_SHORTCUTS[id] || '',
    hand: midi < 60 ? 'lh' : 'rh',
    staffPos,
    isMiddleC: midi === 60
  });
}

const KEYBOARD_PRESETS = {
  '29': { minMidi: 48, maxMidi: 76, label: '29 Teclas (Zoom C3–E5)' },
  '37': { minMidi: 48, maxMidi: 84, label: '37 Teclas (C3–C6 · 3 Octavas)' },
  '49': { minMidi: 36, maxMidi: 84, label: '49 Teclas (C2–C6 · 4 Octavas)' },
  '61': { minMidi: 36, maxMidi: 96, label: '61 Teclas (C2–C7 · 5 Octavas)' },
  '76': { minMidi: 28, maxMidi: 103, label: '76 Teclas (E1–G7)' },
  '88': { minMidi: 21, maxMidi: 108, label: '88 Teclas (A0–C8 · Piano Completo)' }
};

const NOTE_BY_ID = {};
const NOTE_BY_KEY = {};
const NOTE_BY_MIDI = {};
ALL_PIANO_NOTES.forEach((n) => {
  NOTE_BY_ID[n.id] = n;
  if (n.key) NOTE_BY_KEY[n.key] = n;
  NOTE_BY_MIDI[n.midi] = n;
});

const savedKbPreset = localStorage.getItem('kp_kb_preset') || '61';
const savedMinMidi = Number(localStorage.getItem('kp_kb_min') || 36);
const savedMaxMidi = Number(localStorage.getItem('kp_kb_max') || 96);

function computeNotesForPreset(presetKey, customMin = savedMinMidi, customMax = savedMaxMidi) {
  if (presetKey === 'custom') {
    const lo = Math.max(21, Math.min(customMin, customMax));
    const hi = Math.min(108, Math.max(customMin, customMax));
    return ALL_PIANO_NOTES.filter((n) => n.midi >= lo && n.midi <= hi);
  }
  const p = KEYBOARD_PRESETS[presetKey] || KEYBOARD_PRESETS['61'];
  return ALL_PIANO_NOTES.filter((n) => n.midi >= p.minMidi && n.midi <= p.maxMidi);
}

let NOTES_DATA = computeNotesForPreset(savedKbPreset, savedMinMidi, savedMaxMidi);

// ==================== LAS 6 TRÍADAS ESENCIALES E INVERSIONES ====================
const TRIADS_DB = {
  C: {
    title: 'Do Mayor (C)',
    feeling: 'Sensación luminosa y estable (Tónica I)',
    bass: 'C3',
    inversions: [
      { label: 'Fundamental (1-3-5)', notes: ['C4', 'E4', 'G4'], fingers: [1, 3, 5], pivot: 'C4', pivotTip: 'Comparte Do4 con Fa Mayor y La menor' },
      { label: '1ª Inversión (1-2-5)', notes: ['E4', 'G4', 'C5'], fingers: [1, 2, 5], pivot: 'E4', pivotTip: 'Comparte Mi4 y Sol4 con Mi menor' },
      { label: '2ª Inversión (1-3-5)', notes: ['G3', 'C4', 'E4'], fingers: [1, 3, 5], pivot: 'G3', pivotTip: 'Comparte Sol3 con Sol Mayor fundamental' }
    ]
  },
  G: {
    title: 'Sol Mayor (G)',
    feeling: 'Sensación abierta y brillante (Dominante V)',
    bass: 'G3',
    inversions: [
      { label: 'Fundamental (1-3-5)', notes: ['G3', 'B3', 'D4'], fingers: [1, 3, 5], pivot: 'G3', pivotTip: 'Comparte Sol con Do Mayor' },
      { label: '1ª Inversión (1-2-5)', notes: ['B3', 'D4', 'G4'], fingers: [1, 2, 5], pivot: 'G4', pivotTip: 'Transición directa desde Do Mayor manteniendo Sol4 (Dedo 5)' },
      { label: '2ª Inversión (1-3-5)', notes: ['D4', 'G4', 'B4'], fingers: [1, 3, 5], pivot: 'D4', pivotTip: 'Comparte Re4 con Re menor' }
    ]
  },
  Am: {
    title: 'La menor (Am)',
    feeling: 'Sensación melancólica y reflexiva (Relativo vi)',
    bass: 'A3',
    inversions: [
      { label: 'Fundamental (1-3-5)', notes: ['A3', 'C4', 'E4'], fingers: [1, 3, 5], pivot: 'C4', pivotTip: 'Comparte Do4 y Mi4 con Do Mayor (solo mueve un dedo)' },
      { label: '1ª Inversión (1-2-5)', notes: ['C4', 'E4', 'A4'], fingers: [1, 2, 5], pivot: 'C4', pivotTip: 'Desde Do Mayor (C4-E4-G4), solo sube Sol4 a La4' },
      { label: '2ª Inversión (1-3-5)', notes: ['E4', 'A4', 'C5'], fingers: [1, 3, 5], pivot: 'E4', pivotTip: 'Conecta limpio con Fa Mayor' }
    ]
  },
  F: {
    title: 'Fa Mayor (F)',
    feeling: 'Sensación cálida y expansiva (Subdominante IV)',
    bass: 'F3',
    inversions: [
      { label: 'Fundamental (1-3-5)', notes: ['F4', 'A4', 'C5'], fingers: [1, 3, 5], pivot: 'C5', pivotTip: 'Comparte Fa y La con Re menor' },
      { label: '1ª Inversión (1-2-5)', notes: ['A3', 'C4', 'F4'], fingers: [1, 2, 5], pivot: 'C4', pivotTip: 'Desde La menor (A3-C4-E4), solo sube Mi4 a Fa4' },
      { label: '2ª Inversión (1-3-5)', notes: ['C4', 'F4', 'A4'], fingers: [1, 3, 5], pivot: 'C4', pivotTip: '¡Favorita! Desde Do Mayor (C4-E4-G4) mantienes el pulgar en C4' }
    ]
  },
  Dm: {
    title: 'Re menor (Dm)',
    feeling: 'Sensación seria y cinemática (Supertonica ii)',
    bass: 'D3',
    inversions: [
      { label: 'Fundamental (1-3-5)', notes: ['D4', 'F4', 'A4'], fingers: [1, 3, 5], pivot: 'F4', pivotTip: 'Comparte Fa4 y La4 con Fa Mayor' },
      { label: '1ª Inversión (1-2-5)', notes: ['F4', 'A4', 'D5'], fingers: [1, 2, 5], pivot: 'F4', pivotTip: 'Excelente enlace hacia Sol Mayor' },
      { label: '2ª Inversión (1-3-5)', notes: ['A3', 'D4', 'F4'], fingers: [1, 3, 5], pivot: 'A3', pivotTip: 'Comparte La3 con La menor' }
    ]
  },
  Em: {
    title: 'Mi menor (Em)',
    feeling: 'Sensación introspectiva y nocturna (Mediante iii)',
    bass: 'E3',
    inversions: [
      { label: 'Fundamental (1-3-5)', notes: ['E4', 'G4', 'B4'], fingers: [1, 3, 5], pivot: 'E4', pivotTip: 'Comparte Mi4 y Sol4 con Do Mayor' },
      { label: '1ª Inversión (1-2-5)', notes: ['G3', 'B3', 'E4'], fingers: [1, 2, 5], pivot: 'G3', pivotTip: 'Desde Do Mayor solo baja Do4 a Si3' },
      { label: '2ª Inversión (1-3-5)', notes: ['B3', 'E4', 'G4'], fingers: [1, 3, 5], pivot: 'G4', pivotTip: 'Comparte Si3 y Sol4 con Sol Mayor' }
    ]
  }
};

// ==================== REPERTORIO DE CANCIONES (BLOQUE 3 & SYNTHESIA) ====================
const SONGS_DB = {
  // ==================== POOL DE ROCK EN ESPAÑOL CLÁSICO (CON LETRAS SINCRONIZADAS) ====================
  mariposa: {
    title: 'Fito Páez — Mariposa Tecknicolor (Riff de Piano en Do · 4/4)',
    meter: 4,
    defaultBpm: 84,
    verses: {
      1: 'Todas las mañanas que viví...',
      2: '...todas las calles donde me escondí',
      3: 'El encantamiento de un amor...',
      4: '...Mariposa Tecknicolor'
    },
    steps: [
      // Compás 1: Do Mayor (C: Do-Mi-Sol) — "Todas las mañanas..."
      { measure: 1, beat: 1, chord: 'C (Do)', lyric: 'To-', rh: { note: 'G4', finger: 1 }, lh: { note: 'C3', finger: 5 }, lhChord: ['C3', 'E3', 'G3'], label: 'C (Do-Mi-Sol) + Sol' },
      { measure: 1, beat: 2, chord: '', lyric: '-das', rh: { note: 'C5', finger: 3 }, lh: null, label: 'Do5' },
      { measure: 1, beat: 3, chord: '', lyric: 'las', rh: { note: 'D5', finger: 4 }, lh: null, label: 'Re5' },
      { measure: 1, beat: 4, chord: '', lyric: 'ma-', rh: { note: 'E5', finger: 5 }, lh: null, label: 'Mi5' },
      { measure: 1, beat: 4, chord: '', lyric: '-ña-', rh: { note: 'C5', finger: 3 }, lh: null, label: 'Do5' },

      // Compás 2: Sol Mayor con bajo en Si (G/B: Re-Sol-Si) — "...nas que viví"
      { measure: 2, beat: 1, chord: 'G/B (Sol)', lyric: '-nas', rh: { note: 'G4', finger: 1 }, lh: { note: 'B2', finger: 5 }, lhChord: ['D3', 'G3', 'B3'], label: 'G/B (Re-Sol-Si) + Sol' },
      { measure: 2, beat: 2, chord: '', lyric: 'que', rh: { note: 'B4', finger: 2 }, lh: null, label: 'Si4' },
      { measure: 2, beat: 3, chord: '', lyric: 'vi-', rh: { note: 'C5', finger: 3 }, lh: null, label: 'Do5' },
      { measure: 2, beat: 4, chord: '', lyric: '-ví,', rh: { note: 'D5', finger: 4 }, lh: null, label: 'Re5' },
      { measure: 2, beat: 4, chord: '', lyric: 'to-', rh: { note: 'B4', finger: 2 }, lh: null, label: 'Si4' },

      // Compás 3: La menor (Am: Mi-La-Do) — "...das las calles donde"
      { measure: 3, beat: 1, chord: 'Am (Lam)', lyric: '-das', rh: { note: 'E4', finger: 1 }, lh: { note: 'A2', finger: 5 }, lhChord: ['E3', 'A3', 'C4'], label: 'Am (Mi-La-Do) + Mi' },
      { measure: 3, beat: 2, chord: '', lyric: 'las', rh: { note: 'A4', finger: 3 }, lh: null, label: 'La4' },
      { measure: 3, beat: 3, chord: '', lyric: 'ca-', rh: { note: 'B4', finger: 4 }, lh: null, label: 'Si4' },
      { measure: 3, beat: 4, chord: '', lyric: '-lles', rh: { note: 'C5', finger: 5 }, lh: null, label: 'Do5' },
      { measure: 3, beat: 4, chord: '', lyric: 'don-', rh: { note: 'A4', finger: 3 }, lh: null, label: 'La4' },

      // Compás 4: Fa Mayor → Sol Mayor ("...de me escondí / Mariposa Tecknicolor")
      { measure: 4, beat: 1, chord: 'F (Fa)', lyric: '-de', rh: { note: 'F4', finger: 1 }, lh: { note: 'F3', finger: 5 }, lhChord: ['F3', 'A3', 'C4'], label: 'F (Fa-La-Do) + Fa' },
      { measure: 4, beat: 2, chord: '', lyric: 'me es-', rh: { note: 'A4', finger: 2 }, lh: null, label: 'La4' },
      { measure: 4, beat: 3, chord: 'G (Sol)', lyric: '-con-', rh: { note: 'D5', finger: 5 }, lh: { note: 'G3', finger: 5 }, lhChord: ['D3', 'G3', 'B3'], label: 'G (Re-Sol-Si) + Re5' },
      { measure: 4, beat: 4, chord: '', lyric: '-dí...', rh: { note: 'B4', finger: 3 }, lh: null, label: 'Si4' },
      { measure: 4, beat: 4, chord: 'C (Do)', lyric: '¡Fin!', rh: { note: 'C5', finger: 4 }, lh: { note: 'C3', finger: 5 }, lhChord: ['C3', 'E3', 'G3'], label: 'Resolución C (Do)' }
    ]
  },

  musica_ligera: {
    title: 'Soda Stereo — De Música Ligera (Bm - G - D - A · 4/4)',
    meter: 4,
    defaultBpm: 92,
    verses: {
      1: 'Ella durmió al calor de las masas...',
      2: '...y yo desperté queriendo soñarla',
      3: 'Algún tiempo atrás pensé en escribirle...',
      4: '...De aquel amor de música ligera'
    },
    steps: [
      // Compás 1: Si menor (Bm: Si-Re-Fa#) + Sol Mayor (G: Sol-Si-Re)
      { measure: 1, beat: 1, chord: 'Bm (Sim)', lyric: 'E-', rh: { note: 'F#4', finger: 2 }, lh: { note: 'B2', finger: 5 }, lhChord: ['B2', 'D3', 'F#3'], label: 'Bm (Si-Re-Fa#)' },
      { measure: 1, beat: 2, chord: '', lyric: '-lla', rh: { note: 'B4', finger: 4 }, lh: null, label: 'Si4' },
      { measure: 1, beat: 3, chord: 'G (Sol)', lyric: 'dur-', rh: { note: 'D5', finger: 5 }, lh: { note: 'G2', finger: 5 }, lhChord: ['G2', 'B2', 'D3'], label: 'G (Sol-Si-Re) + Re5' },
      { measure: 1, beat: 4, chord: '', lyric: '-mió', rh: { note: 'B4', finger: 3 }, lh: null, label: 'Si4' },

      // Compás 2: Re Mayor (D: Re-Fa#-La) + La Mayor (A: La-Do#-Mi)
      { measure: 2, beat: 1, chord: 'D (Re)', lyric: 'al ca-', rh: { note: 'A4', finger: 3 }, lh: { note: 'D3', finger: 5 }, lhChord: ['D3', 'F#3', 'A3'], label: 'D (Re-Fa#-La) + La4' },
      { measure: 2, beat: 2, chord: '', lyric: '-lor', rh: { note: 'F#4', finger: 2 }, lh: null, label: 'Fa#4' },
      { measure: 2, beat: 3, chord: 'A (La)', lyric: 'de las', rh: { note: 'E4', finger: 1 }, lh: { note: 'A2', finger: 5 }, lhChord: ['A2', 'C#3', 'E3'], label: 'A (La-Do#-Mi) + Mi4' },
      { measure: 2, beat: 4, chord: '', lyric: 'ma-sas', rh: { note: 'A4', finger: 3 }, lh: null, label: 'La4' },

      // Compás 3: "Y yo desperté..." (Bm -> G)
      { measure: 3, beat: 1, chord: 'Bm (Sim)', lyric: 'Y', rh: { note: 'D5', finger: 5 }, lh: { note: 'B2', finger: 5 }, lhChord: ['B2', 'D3', 'F#3'], label: 'Bm ("Y yo desperté...")' },
      { measure: 3, beat: 2, chord: '', lyric: 'yo', rh: { note: 'C#5', finger: 4 }, lh: null, label: 'Do#5' },
      { measure: 3, beat: 3, chord: 'G (Sol)', lyric: 'des-per-', rh: { note: 'B4', finger: 3 }, lh: { note: 'G2', finger: 5 }, lhChord: ['G2', 'B2', 'D3'], label: 'G + Si4' },
      { measure: 3, beat: 4, chord: '', lyric: '-té', rh: { note: 'G4', finger: 1 }, lh: null, label: 'Sol4' },

      // Compás 4: "...queriendo soñarla" (D -> A)
      { measure: 4, beat: 1, chord: 'D (Re)', lyric: 'que-', rh: { note: 'F#4', finger: 2 }, lh: { note: 'D3', finger: 5 }, lhChord: ['D3', 'F#3', 'A3'], label: 'D + Fa#4' },
      { measure: 4, beat: 2, chord: '', lyric: '-rien-', rh: { note: 'A4', finger: 4 }, lh: null, label: 'La4' },
      { measure: 4, beat: 3, chord: 'A (La)', lyric: '-do so-', rh: { note: 'E4', finger: 1 }, lh: { note: 'A2', finger: 5 }, lhChord: ['A2', 'C#3', 'E3'], label: 'A + Mi4' },
      { measure: 4, beat: 4, chord: '', lyric: '-ñar-la', rh: { note: 'F#4', finger: 2 }, lh: null, label: 'Cierre Fa#4' }
    ]
  },

  lamento: {
    title: 'Enanitos Verdes — Lamento Boliviano (Mi menor · 4/4)',
    meter: 4,
    defaultBpm: 86,
    verses: {
      1: 'Me quieren agitar, me incitan a gritar...',
      2: 'Soy como una roca, palabras no me tocan...',
      3: '¡Y yo estoy aquí, borracho y loco...',
      4: '...y mi corazón idiota siempre brillará!'
    },
    steps: [
      // Compás 1: Mi menor (Em: Mi-Sol-Si) — "Me quieren agitar..."
      { measure: 1, beat: 1, chord: 'Em (Mim)', lyric: 'Me', rh: { note: 'B4', finger: 5 }, lh: { note: 'E3', finger: 5 }, lhChord: ['E3', 'G3', 'B3'], label: 'Em (Mi-Sol-Si) + Si4' },
      { measure: 1, beat: 2, chord: '', lyric: 'quie-', rh: { note: 'B4', finger: 5 }, lh: null, label: 'Si4' },
      { measure: 1, beat: 3, chord: '', lyric: '-ren', rh: { note: 'A4', finger: 4 }, lh: null, label: 'La4' },
      { measure: 1, beat: 4, chord: '', lyric: 'a-gi-tar', rh: { note: 'G4', finger: 3 }, lh: null, label: 'Sol4' },

      // Compás 2: Si menor (Bm: Si-Re-Fa#)
      { measure: 2, beat: 1, chord: 'Bm (Sim)', lyric: 'Soy', rh: { note: 'F#4', finger: 2 }, lh: { note: 'B2', finger: 5 }, lhChord: ['B2', 'D3', 'F#3'], label: 'Bm (Si-Re-Fa#) + Fa#4' },
      { measure: 2, beat: 2, chord: '', lyric: 'co-mo', rh: { note: 'F#4', finger: 2 }, lh: null, label: 'Fa#4' },
      { measure: 2, beat: 3, chord: '', lyric: 'u-na', rh: { note: 'E4', finger: 1 }, lh: null, label: 'Mi4' },
      { measure: 2, beat: 4, chord: '', lyric: 'ro-ca', rh: { note: 'F#4', finger: 2 }, lh: null, label: 'Fa#4' },

      // Compás 3: La menor (Am: La-Do-Mi) — Coro: "Y yo estoy aquí, borracho y loco..."
      { measure: 3, beat: 1, chord: 'Am (Lam)', lyric: 'Y yo es-', rh: { note: 'A4', finger: 4 }, lh: { note: 'A2', finger: 5 }, lhChord: ['E3', 'A3', 'C4'], label: 'Am (La-Do-Mi) + La4' },
      { measure: 3, beat: 2, chord: '', lyric: '-toy', rh: { note: 'A4', finger: 4 }, lh: null, label: 'La4' },
      { measure: 3, beat: 3, chord: '', lyric: 'a-', rh: { note: 'G4', finger: 3 }, lh: null, label: 'Sol4' },
      { measure: 3, beat: 4, chord: '', lyric: '-quí,', rh: { note: 'E4', finger: 1 }, lh: null, label: 'Mi4' },

      // Compás 4: Mi menor -> Si Mayor (B7) — "...borracho y loco, siempre brillará"
      { measure: 4, beat: 1, chord: 'Em (Mim)', lyric: 'bo-rra-', rh: { note: 'G4', finger: 3 }, lh: { note: 'E3', finger: 5 }, lhChord: ['E3', 'G3', 'B3'], label: 'Em + Sol4' },
      { measure: 4, beat: 2, chord: 'B7 (Si7)', lyric: '-cho y', rh: { note: 'F#4', finger: 2 }, lh: { note: 'B2', finger: 5 }, lhChord: ['B2', 'D#3', 'F#3'], label: 'B7 (Si-Re#-Fa#)' },
      { measure: 4, beat: 3, chord: 'Em (Mim)', lyric: 'lo-', rh: { note: 'E4', finger: 1 }, lh: { note: 'E3', finger: 5 }, lhChord: ['E3', 'G3', 'B3'], label: 'Resolución Em (Mi)' },
      { measure: 4, beat: 4, chord: '', lyric: '-co!', rh: { note: 'E4', finger: 1 }, lh: null, label: 'Mi4' }
    ]
  },

  hombre_g: {
    title: 'Hombres G — Devuélveme a mi chica (C - Am - F - G · 100% Teclas Blancas)',
    meter: 4,
    defaultBpm: 90,
    verses: {
      1: 'Estoy llorando en mi habitación...',
      2: '...todo se nubla a mi alrededor',
      3: '¡Sufre mamón, devuélveme a mi chica...',
      4: '...o te retorcerás entre polvos pica-pica!'
    },
    steps: [
      // Compás 1: Do Mayor (C: Do-Mi-Sol) — "Estoy llorando en mi habitación..."
      { measure: 1, beat: 1, chord: 'C (Do)', lyric: 'Es-', rh: { note: 'G4', finger: 5 }, lh: { note: 'C3', finger: 5 }, lhChord: ['C3', 'E3', 'G3'], label: 'C (Do-Mi-Sol) + Sol' },
      { measure: 1, beat: 2, chord: '', lyric: '-toy', rh: { note: 'E4', finger: 3 }, lh: null, label: 'Mi4' },
      { measure: 1, beat: 3, chord: '', lyric: 'llo-', rh: { note: 'C4', finger: 1 }, lh: null, label: 'Do4' },
      { measure: 1, beat: 4, chord: '', lyric: '-ran-do', rh: { note: 'E4', finger: 3 }, lh: null, label: 'Mi4' },

      // Compás 2: La menor (Am: La-Do-Mi)
      { measure: 2, beat: 1, chord: 'Am (Lam)', lyric: 'to-', rh: { note: 'A4', finger: 5 }, lh: { note: 'A2', finger: 5 }, lhChord: ['E3', 'A3', 'C4'], label: 'Am (La-Do-Mi) + La4' },
      { measure: 2, beat: 2, chord: '', lyric: '-do', rh: { note: 'G4', finger: 4 }, lh: null, label: 'Sol4' },
      { measure: 2, beat: 3, chord: '', lyric: 'se', rh: { note: 'E4', finger: 2 }, lh: null, label: 'Mi4' },
      { measure: 2, beat: 4, chord: '', lyric: 'nu-bla', rh: { note: 'C4', finger: 1 }, lh: null, label: 'Do4' },

      // Compás 3: Fa Mayor (F: Fa-La-Do) — "¡Sufre mamón..."
      { measure: 3, beat: 1, chord: 'F (Fa)', lyric: '¡Su-', rh: { note: 'F4', finger: 3 }, lh: { note: 'F3', finger: 5 }, lhChord: ['F3', 'A3', 'C4'], label: 'F (Fa-La-Do) + Fa4' },
      { measure: 3, beat: 2, chord: '', lyric: '-fre', rh: { note: 'A4', finger: 5 }, lh: null, label: 'La4' },
      { measure: 3, beat: 3, chord: '', lyric: 'ma-', rh: { note: 'G4', finger: 4 }, lh: null, label: 'Sol4' },
      { measure: 3, beat: 4, chord: '', lyric: '-món,', rh: { note: 'F4', finger: 3 }, lh: null, label: 'Fa4' },

      // Compás 4: Sol Mayor (G: Sol-Si-Re) -> "...devuélveme a mi chica!"
      { measure: 4, beat: 1, chord: 'G (Sol)', lyric: 'de-', rh: { note: 'D4', finger: 2 }, lh: { note: 'G3', finger: 5 }, lhChord: ['D3', 'G3', 'B3'], label: 'G (Sol-Si-Re) + Re4' },
      { measure: 4, beat: 2, chord: '', lyric: '-vuél-', rh: { note: 'G4', finger: 5 }, lh: null, label: 'Sol4' },
      { measure: 4, beat: 3, chord: '', lyric: '-ve-me', rh: { note: 'E4', finger: 3 }, lh: null, label: 'Mi4' },
      { measure: 4, beat: 4, chord: 'C (Do)', lyric: 'chi-ca!', rh: { note: 'C4', finger: 1 }, lh: { note: 'C3', finger: 5 }, lhChord: ['C3', 'E3', 'G3'], label: 'Cierre C (Do)' }
    ]
  },

  afuera: {
    title: 'Caifanes — Afuera (Riff + Coro en La menor · 4/4)',
    meter: 4,
    defaultBpm: 82,
    verses: {
      1: 'Muchos años uno cree que el caer es subir...',
      2: '...y ni siquiera estás adentro',
      3: '¡Afuera tú no existes, solo adentro...',
      4: '...Afuera te desbarata el viento!'
    },
    steps: [
      // Compás 1: Riff hipnótico en La menor (Am: La-Do-Mi)
      { measure: 1, beat: 1, chord: 'Am (Lam)', lyric: 'Mu-', rh: { note: 'E5', finger: 5 }, lh: { note: 'A2', finger: 5 }, lhChord: ['E3', 'A3', 'C4'], label: 'Am (Riff Mi5)' },
      { measure: 1, beat: 2, chord: '', lyric: '-chos', rh: { note: 'C5', finger: 3 }, lh: null, label: 'Do5' },
      { measure: 1, beat: 3, chord: '', lyric: 'a-', rh: { note: 'A4', finger: 1 }, lh: null, label: 'La4' },
      { measure: 1, beat: 4, chord: '', lyric: '-ños', rh: { note: 'B4', finger: 2 }, lh: null, label: 'Si4' },

      // Compás 2: Fa Mayor (F: Fa-La-Do) -> Mi Mayor (E)
      { measure: 2, beat: 1, chord: 'F (Fa)', lyric: 'u-', rh: { note: 'C5', finger: 3 }, lh: { note: 'F3', finger: 5 }, lhChord: ['F3', 'A3', 'C4'], label: 'F (Fa-La-Do) + Do5' },
      { measure: 2, beat: 2, chord: '', lyric: '-no', rh: { note: 'A4', finger: 1 }, lh: null, label: 'La4' },
      { measure: 2, beat: 3, chord: 'E (Mi)', lyric: 'cre-', rh: { note: 'B4', finger: 2 }, lh: { note: 'E3', finger: 5 }, lhChord: ['E3', 'G#3', 'B3'], label: 'E (Mi-Sol#-Si) + Si4' },
      { measure: 2, beat: 4, chord: '', lyric: '-e', rh: { note: 'G#4', finger: 1 }, lh: null, label: 'Sol#4' },

      // Compás 3: Coro — "Afuera tú no existes, solo adentro..." (C -> G)
      { measure: 3, beat: 1, chord: 'C (Do)', lyric: '¡A-', rh: { note: 'E5', finger: 5 }, lh: { note: 'C3', finger: 5 }, lhChord: ['C3', 'E3', 'G3'], label: 'C ("Afuera tú no existes...")' },
      { measure: 3, beat: 2, chord: '', lyric: '-fue-', rh: { note: 'D5', finger: 4 }, lh: null, label: 'Re5' },
      { measure: 3, beat: 3, chord: 'G (Sol)', lyric: '-ra', rh: { note: 'B4', finger: 2 }, lh: { note: 'G3', finger: 5 }, lhChord: ['D3', 'G3', 'B3'], label: 'G (Sol-Si-Re) + Si4' },
      { measure: 3, beat: 4, chord: '', lyric: 'tú', rh: { note: 'G4', finger: 1 }, lh: null, label: 'Sol4' },

      // Compás 4: "...no existes, solo adentro" (Am -> F)
      { measure: 4, beat: 1, chord: 'Am (Lam)', lyric: 'no e-', rh: { note: 'C5', finger: 4 }, lh: { note: 'A2', finger: 5 }, lhChord: ['E3', 'A3', 'C4'], label: 'Am + Do5' },
      { measure: 4, beat: 2, chord: '', lyric: '-xis-', rh: { note: 'B4', finger: 3 }, lh: null, label: 'Si4' },
      { measure: 4, beat: 3, chord: 'F (Fa)', lyric: '-tes,', rh: { note: 'A4', finger: 2 }, lh: { note: 'F3', finger: 5 }, lhChord: ['F3', 'A3', 'C4'], label: 'F (Fa-La-Do) + La4' },
      { measure: 4, beat: 4, chord: '', lyric: 'a-den-tro!', rh: { note: 'A4', finger: 2 }, lh: null, label: 'La4' }
    ]
  },

  rayando: {
    title: 'Maná — Rayando el Sol (Balada Piano Rock · 4/4)',
    meter: 4,
    defaultBpm: 76,
    verses: {
      1: 'Rayando el sol, desesperación...',
      2: '...es más fácil llegar al sol que a tu corazón',
      3: 'Y muero por ti, viviendo sin ti...',
      4: '...y no aguanto, me duele tanto estar así'
    },
    steps: [
      // Compás 1: Sol Mayor (G: Sol-Si-Re) -> Re Mayor (D: Re-Fa#-La)
      { measure: 1, beat: 1, chord: 'G (Sol)', lyric: 'Ra-', rh: { note: 'B4', finger: 3 }, lh: { note: 'G3', finger: 5 }, lhChord: ['D3', 'G3', 'B3'], label: 'G ("Rayando el sol...")' },
      { measure: 1, beat: 2, chord: '', lyric: '-yan-', rh: { note: 'C5', finger: 4 }, lh: null, label: 'Do5' },
      { measure: 1, beat: 3, chord: 'D (Re)', lyric: '-do el', rh: { note: 'D5', finger: 5 }, lh: { note: 'D3', finger: 5 }, lhChord: ['D3', 'F#3', 'A3'], label: 'D (Re-Fa#-La) + Re5' },
      { measure: 1, beat: 4, chord: '', lyric: 'sol,', rh: { note: 'A4', finger: 2 }, lh: null, label: 'La4' },

      // Compás 2: Mi menor (Em: Mi-Sol-Si) -> Do Mayor (C: Do-Mi-Sol)
      { measure: 2, beat: 1, chord: 'Em (Mim)', lyric: 'de-', rh: { note: 'G4', finger: 1 }, lh: { note: 'E3', finger: 5 }, lhChord: ['E3', 'G3', 'B3'], label: 'Em (Mi-Sol-Si) + Sol4' },
      { measure: 2, beat: 2, chord: '', lyric: '-ses-', rh: { note: 'B4', finger: 3 }, lh: null, label: 'Si4' },
      { measure: 2, beat: 3, chord: 'C (Do)', lyric: '-pe-ra-', rh: { note: 'C5', finger: 4 }, lh: { note: 'C3', finger: 5 }, lhChord: ['C3', 'E3', 'G3'], label: 'C (Do-Mi-Sol) + Do5' },
      { measure: 2, beat: 4, chord: '', lyric: '-ción', rh: { note: 'G4', finger: 1 }, lh: null, label: 'Sol4' },

      // Compás 3: "Es más fácil llegar al sol..." (G -> D)
      { measure: 3, beat: 1, chord: 'G (Sol)', lyric: 'Es más', rh: { note: 'B4', finger: 3 }, lh: { note: 'G3', finger: 5 }, lhChord: ['D3', 'G3', 'B3'], label: 'G + Si4' },
      { measure: 3, beat: 2, chord: '', lyric: 'fá-cil', rh: { note: 'D5', finger: 5 }, lh: null, label: 'Re5' },
      { measure: 3, beat: 3, chord: 'D (Re)', lyric: 'lle-gar', rh: { note: 'A4', finger: 2 }, lh: { note: 'D3', finger: 5 }, lhChord: ['D3', 'F#3', 'A3'], label: 'D + La4' },
      { measure: 3, beat: 4, chord: '', lyric: 'al sol', rh: { note: 'F#4', finger: 1 }, lh: null, label: 'Fa#4' },

      // Compás 4: "...que a tu corazón" (C -> D -> G)
      { measure: 4, beat: 1, chord: 'C (Do)', lyric: 'que a', rh: { note: 'E4', finger: 1 }, lh: { note: 'C3', finger: 5 }, lhChord: ['C3', 'E3', 'G3'], label: 'C + Mi4' },
      { measure: 4, beat: 2, chord: '', lyric: 'tu', rh: { note: 'G4', finger: 3 }, lh: null, label: 'Sol4' },
      { measure: 4, beat: 3, chord: 'D (Re)', lyric: 'co-ra-', rh: { note: 'F#4', finger: 2 }, lh: { note: 'D3', finger: 5 }, lhChord: ['D3', 'F#3', 'A3'], label: 'D + Fa#4' },
      { measure: 4, beat: 4, chord: 'G (Sol)', lyric: '-zón', rh: { note: 'G4', finger: 3 }, lh: { note: 'G3', finger: 5 }, lhChord: ['D3', 'G3', 'B3'], label: 'Resolución G (Sol)' }
    ]
  },

  la_flaca: {
    title: 'Jarabe de Palo — La Flaca (Am - E - G - D - F - C · 4/4)',
    meter: 4,
    defaultBpm: 80,
    verses: {
      1: 'En la vida conocí mujer igual a la Flaca...',
      2: '...coral negro de La Habana, tremendísima mulata',
      3: '¡Por un beso de la Flaca daría lo que fuera...',
      4: '...por un beso de ella, aunque sólo uno fuera!'
    },
    steps: [
      // Compás 1: La menor (Am: La-Do-Mi) -> Mi Mayor (E: Mi-Sol#-Si)
      { measure: 1, beat: 1, chord: 'Am (Lam)', lyric: 'En la', rh: { note: 'A4', finger: 2 }, lh: { note: 'A2', finger: 5 }, lhChord: ['E3', 'A3', 'C4'], label: 'Am ("Por un beso de la Flaca...")' },
      { measure: 1, beat: 2, chord: '', lyric: 'vi-da', rh: { note: 'C5', finger: 4 }, lh: null, label: 'Do5' },
      { measure: 1, beat: 3, chord: 'E (Mi)', lyric: 'co-no-', rh: { note: 'B4', finger: 3 }, lh: { note: 'E3', finger: 5 }, lhChord: ['E3', 'G#3', 'B3'], label: 'E (Mi-Sol#-Si) + Si4' },
      { measure: 1, beat: 4, chord: '', lyric: '-cí', rh: { note: 'G#4', finger: 1 }, lh: null, label: 'Sol#4' },

      // Compás 2: Sol Mayor (G: Sol-Si-Re) -> Re Mayor (D: Re-Fa#-La)
      { measure: 2, beat: 1, chord: 'G (Sol)', lyric: 'mu-jer', rh: { note: 'G4', finger: 1 }, lh: { note: 'G3', finger: 5 }, lhChord: ['D3', 'G3', 'B3'], label: 'G (Sol-Si-Re) + Sol4' },
      { measure: 2, beat: 2, chord: '', lyric: 'i-gual', rh: { note: 'B4', finger: 3 }, lh: null, label: 'Si4' },
      { measure: 2, beat: 3, chord: 'D (Re)', lyric: 'a la', rh: { note: 'A4', finger: 2 }, lh: { note: 'D3', finger: 5 }, lhChord: ['D3', 'F#3', 'A3'], label: 'D (Re-Fa#-La) + La4' },
      { measure: 2, beat: 4, chord: '', lyric: 'Fla-ca', rh: { note: 'F#4', finger: 1 }, lh: null, label: 'Fa#4' },

      // Compás 3: Fa Mayor (F: Fa-La-Do) -> Do Mayor (C: Do-Mi-Sol)
      { measure: 3, beat: 1, chord: 'F (Fa)', lyric: 'Por un', rh: { note: 'F4', finger: 1 }, lh: { note: 'F3', finger: 5 }, lhChord: ['F3', 'A3', 'C4'], label: 'F (Fa-La-Do) + Fa4' },
      { measure: 3, beat: 2, chord: '', lyric: 'be-so', rh: { note: 'A4', finger: 3 }, lh: null, label: 'La4' },
      { measure: 3, beat: 3, chord: 'C (Do)', lyric: 'de la', rh: { note: 'G4', finger: 2 }, lh: { note: 'C3', finger: 5 }, lhChord: ['C3', 'E3', 'G3'], label: 'C (Do-Mi-Sol) + Sol4' },
      { measure: 3, beat: 4, chord: '', lyric: 'Fla-ca', rh: { note: 'E4', finger: 1 }, lh: null, label: 'Mi4' },

      // Compás 4: Re menor (Dm) -> Mi Mayor (E)
      { measure: 4, beat: 1, chord: 'Dm (Rem)', lyric: 'da-rí-a', rh: { note: 'F4', finger: 2 }, lh: { note: 'D3', finger: 5 }, lhChord: ['D3', 'F3', 'A3'], label: 'Dm (Re-Fa-La) + Fa4' },
      { measure: 4, beat: 2, chord: '', lyric: 'lo que', rh: { note: 'D4', finger: 1 }, lh: null, label: 'Re4' },
      { measure: 4, beat: 3, chord: 'E (Mi)', lyric: 'fue-', rh: { note: 'E4', finger: 2 }, lh: { note: 'E3', finger: 5 }, lhChord: ['E3', 'G#3', 'B3'], label: 'E (Dominante Mi)' },
      { measure: 4, beat: 4, chord: '', lyric: '-ra!', rh: { note: 'G#4', finger: 3 }, lh: null, label: 'Sol#4' }
    ]
  },

  calamaro_flaca: {
    title: 'Andrés Calamaro — Flaca (Intro + Solo Instrumental · 4/4)',
    meter: 4,
    defaultBpm: 78,
    verses: {
      1: 'Flaca, no me claves tus puñales...',
      2: '...por la espalda, tan profundo',
      3: 'No me duelen, no me hacen mal...',
      4: '...lejos, en el centro de la tierra'
    },
    steps: [
      // Compás 1: Sol Mayor (G: Sol-Si-Re) -> Si7 (B7: Si-Re#-Fa#)
      { measure: 1, beat: 1, chord: 'G (Sol)', lyric: 'Fla-', rh: { note: 'B4', finger: 3 }, lh: { note: 'G3', finger: 5 }, lhChord: ['D3', 'G3', 'B3'], label: 'G ("Flaca, no me claves...")' },
      { measure: 1, beat: 2, chord: '', lyric: '-ca,', rh: { note: 'C5', finger: 4 }, lh: null, label: 'Do5' },
      { measure: 1, beat: 3, chord: 'B7 (Si7)', lyric: 'no me', rh: { note: 'D5', finger: 5 }, lh: { note: 'B2', finger: 5 }, lhChord: ['B2', 'D#3', 'F#3'], label: 'B7 (Si-Re#-Fa#) + Re5' },
      { measure: 1, beat: 4, chord: '', lyric: 'cla-ves', rh: { note: 'B4', finger: 3 }, lh: null, label: 'Si4' },

      // Compás 2: Mi menor (Em: Mi-Sol-Si) -> Do Mayor (C: Do-Mi-Sol)
      { measure: 2, beat: 1, chord: 'Em (Mim)', lyric: 'tus pu-', rh: { note: 'G4', finger: 1 }, lh: { note: 'E3', finger: 5 }, lhChord: ['E3', 'G3', 'B3'], label: 'Em (Mi-Sol-Si) + Sol4' },
      { measure: 2, beat: 2, chord: '', lyric: '-ña-les', rh: { note: 'A4', finger: 2 }, lh: null, label: 'La4' },
      { measure: 2, beat: 3, chord: 'C (Do)', lyric: 'por la es-', rh: { note: 'B4', finger: 3 }, lh: { note: 'C3', finger: 5 }, lhChord: ['C3', 'E3', 'G3'], label: 'C (Do-Mi-Sol) + Si4' },
      { measure: 2, beat: 4, chord: '', lyric: '-pal-da', rh: { note: 'G4', finger: 1 }, lh: null, label: 'Sol4' },

      // Compás 3: Sol Mayor (G) -> Re Mayor (D)
      { measure: 3, beat: 1, chord: 'G (Sol)', lyric: 'No me', rh: { note: 'B4', finger: 3 }, lh: { note: 'G3', finger: 5 }, lhChord: ['D3', 'G3', 'B3'], label: 'G + Si4' },
      { measure: 3, beat: 2, chord: '', lyric: 'due-len,', rh: { note: 'G4', finger: 1 }, lh: null, label: 'Sol4' },
      { measure: 3, beat: 3, chord: 'D (Re)', lyric: 'no me ha-', rh: { note: 'A4', finger: 2 }, lh: { note: 'D3', finger: 5 }, lhChord: ['D3', 'F#3', 'A3'], label: 'D (Re-Fa#-La) + La4' },
      { measure: 3, beat: 4, chord: '', lyric: '-cen mal', rh: { note: 'F#4', finger: 1 }, lh: null, label: 'Fa#4' },

      // Compás 4: Resolución en Sol Mayor (G) -> Re Mayor (D)
      { measure: 4, beat: 1, chord: 'G (Sol)', lyric: 'le-jos,', rh: { note: 'G4', finger: 2 }, lh: { note: 'G3', finger: 5 }, lhChord: ['D3', 'G3', 'B3'], label: 'G (Sol Mayor)' },
      { measure: 4, beat: 2, chord: '', lyric: 'en el', rh: { note: 'B4', finger: 4 }, lh: null, label: 'Si4' },
      { measure: 4, beat: 3, chord: 'D (Re)', lyric: 'cen-tro', rh: { note: 'A4', finger: 3 }, lh: { note: 'D3', finger: 5 }, lhChord: ['D3', 'F#3', 'A3'], label: 'D + La4' },
      { measure: 4, beat: 4, chord: 'G (Sol)', lyric: 'tie-rra', rh: { note: 'G4', finger: 2 }, lh: { note: 'G3', finger: 5 }, lhChord: ['D3', 'G3', 'B3'], label: 'Cierre G' }
    ]
  },

  worlds: {
    title: "Kally's Mashup — Worlds Collide ft. Maia Reficco",
    meter: 4,
    defaultBpm: 78,
    verses: {
      1: 'Look at us right now, two different worlds...',
      2: '...turning everything upside down',
      3: 'Can you hear the sound inside my heart?',
      4: 'When our worlds collide!'
    },
    steps: [
      // Compás 1: Acorde Do Mayor (Do - Mi - Sol en barras azules) + Melodía Verde (Sol - Si - Si - La - Do)
      { measure: 1, beat: 1, chord: 'C (Do)', lyric: 'Look', rh: { note: 'G4', finger: 1 }, lh: { note: 'C3', finger: 5 }, lhChord: ['C3', 'E3', 'G3'], label: 'C (Do-Mi-Sol) + Sol' },
      { measure: 1, beat: 2, chord: '', lyric: 'at', rh: { note: 'B4', finger: 3 }, lh: null, label: 'Si' },
      { measure: 1, beat: 3, chord: '', lyric: 'us', rh: { note: 'B4', finger: 3 }, lh: null, label: 'Si' },
      { measure: 1, beat: 4, chord: '', lyric: 'right', rh: { note: 'A4', finger: 2 }, lh: null, label: 'La' },
      { measure: 1, beat: 4, chord: '', lyric: 'now', rh: { note: 'C5', finger: 4 }, lh: null, label: 'Do5' },

      // Compás 2: Acorde Sol Mayor (Sol - Re - Si en barras azules) + Respuesta melódica
      { measure: 2, beat: 1, chord: 'G/D (Sol)', lyric: 'two', rh: { note: 'B4', finger: 3 }, lh: { note: 'G3', finger: 5 }, lhChord: ['D3', 'G3', 'B3'], label: 'G (Sol-Re-Si) + Si' },
      { measure: 2, beat: 2, chord: '', lyric: 'worlds', rh: { note: 'A4', finger: 2 }, lh: null, label: 'La' },
      { measure: 2, beat: 3, chord: '', lyric: 'a-', rh: { note: 'G4', finger: 1 }, lh: null, label: 'Sol' },
      { measure: 2, beat: 4, chord: '', lyric: '-part', rh: { note: 'E4', finger: 1 }, lh: null, label: 'Mi' },

      // Compás 3: Acorde La menor (La - Mi - Do en barras azules) + Subida emotiva
      { measure: 3, beat: 1, chord: 'Am (Lam)', lyric: 'Can', rh: { note: 'E4', finger: 1 }, lh: { note: 'A3', finger: 5 }, lhChord: ['E3', 'A3', 'C4'], label: 'Am (La-Mi-Do) + Mi' },
      { measure: 3, beat: 2, chord: '', lyric: 'you', rh: { note: 'G4', finger: 2 }, lh: null, label: 'Sol' },
      { measure: 3, beat: 3, chord: '', lyric: 'hear', rh: { note: 'A4', finger: 3 }, lh: null, label: 'La' },
      { measure: 3, beat: 4, chord: '', lyric: 'the', rh: { note: 'B4', finger: 4 }, lh: null, label: 'Si' },
      { measure: 3, beat: 4, chord: '', lyric: 'sound', rh: { note: 'C5', finger: 5 }, lh: null, label: 'Do5' },

      // Compás 4: Acorde Fa Mayor -> Sol Mayor ("When our worlds collide")
      { measure: 4, beat: 1, chord: 'F (Fa)', lyric: 'When', rh: { note: 'C5', finger: 5 }, lh: { note: 'F3', finger: 5 }, lhChord: ['F3', 'A3', 'C4'], label: 'F (Fa-La-Do) + Do5' },
      { measure: 4, beat: 2, chord: '', lyric: 'our', rh: { note: 'B4', finger: 4 }, lh: null, label: 'Si' },
      { measure: 4, beat: 3, chord: 'G (Sol)', lyric: 'worlds', rh: { note: 'A4', finger: 3 }, lh: { note: 'G3', finger: 5 }, lhChord: ['D3', 'G3', 'B3'], label: 'G + La' },
      { measure: 4, beat: 4, chord: '', lyric: 'col-', rh: { note: 'G4', finger: 2 }, lh: null, label: 'Sol' },
      { measure: 4, beat: 4, chord: 'C (Do)', lyric: '-lide!', rh: { note: 'E4', finger: 1 }, lh: { note: 'C3', finger: 5 }, lhChord: ['C3', 'E3', 'G3'], label: 'Resolución C (Do)' }
    ]
  },
  ode: {
    title: 'Himno a la Alegría (Semana 1 - Graduación)',
    meter: 4,
    defaultBpm: 72,
    verses: {
      1: 'Escucha hermano la canción de la alegría...',
      2: '...el canto alegre del que espera un nuevo día',
      3: '¡Ven, canta, sueña cantando...',
      4: '...vive soñando el nuevo sol!'
    },
    steps: [
      // Compás 1
      { measure: 1, beat: 1, chord: 'C (Do)', lyric: 'Es-', rh: { note: 'E4', finger: 3 }, lh: { note: 'C3', finger: 5 }, label: 'C (Do)' },
      { measure: 1, beat: 2, chord: '', lyric: '-cu-cha', rh: { note: 'E4', finger: 3 }, lh: null, label: 'C' },
      { measure: 1, beat: 3, chord: '', lyric: 'her-', rh: { note: 'F4', finger: 4 }, lh: null, label: 'C' },
      { measure: 1, beat: 4, chord: '', lyric: '-ma-no', rh: { note: 'G4', finger: 5 }, lh: null, label: 'C' },
      // Compás 2
      { measure: 2, beat: 1, chord: 'G (Sol)', lyric: 'la', rh: { note: 'G4', finger: 5 }, lh: { note: 'G3', finger: 1 }, label: 'G (Sol)' },
      { measure: 2, beat: 2, chord: '', lyric: 'can-', rh: { note: 'F4', finger: 4 }, lh: null, label: 'G' },
      { measure: 2, beat: 3, chord: '', lyric: '-ción', rh: { note: 'E4', finger: 3 }, lh: null, label: 'G' },
      { measure: 2, beat: 4, chord: '', lyric: 'de', rh: { note: 'D4', finger: 2 }, lh: null, label: 'G' },
      // Compás 3
      { measure: 3, beat: 1, chord: 'Am (Lam)', lyric: '¡Ven,', rh: { note: 'C4', finger: 1 }, lh: { note: 'A3', finger: 2 }, label: 'Am (Lam)' },
      { measure: 3, beat: 2, chord: '', lyric: 'can-ta,', rh: { note: 'C4', finger: 1 }, lh: null, label: 'Am' },
      { measure: 3, beat: 3, chord: '', lyric: 'sue-', rh: { note: 'D4', finger: 2 }, lh: null, label: 'Am' },
      { measure: 3, beat: 4, chord: '', lyric: '-ña', rh: { note: 'E4', finger: 3 }, lh: null, label: 'Am' },
      // Compás 4
      { measure: 4, beat: 1, chord: 'F (Fa)', lyric: 'can-', rh: { note: 'E4', finger: 3 }, lh: { note: 'F3', finger: 4 }, label: 'F → G' },
      { measure: 4, beat: 2, chord: 'G (Sol)', lyric: '-tan-', rh: { note: 'D4', finger: 2 }, lh: { note: 'G3', finger: 1 }, label: 'G' },
      { measure: 4, beat: 3, chord: '', lyric: '-do', rh: { note: 'D4', finger: 2 }, lh: null, label: 'G' },
      { measure: 4, beat: 4, chord: 'C (Do)', lyric: 'ya!', rh: { note: 'C4', finger: 1 }, lh: { note: 'C3', finger: 5 }, label: 'C Final' }
    ]
  },
  elise: {
    title: 'Para Elisa — Beethoven (Tema en La menor · 3/4)',
    meter: 3,
    defaultBpm: 72,
    verses: {
      1: '🌹 Compás 1: Motivo inmortal Mi5 - Re#5 - Mi5 - Re#5 - Mi5 - Si4 - Re5 - Do5 - La4',
      2: '🎼 Compás 2: Respuesta sobre La menor (Do4-Mi4-La4) y puente a Mi Mayor (Si4-Sol#4-Do5)',
      3: '🌹 Compás 3: Segunda vuelta del motivo principal con dedos 5 y 4',
      4: '🏁 Compás 4: Cadencia clásica final Mi4 - Do5 - Si4 - La4 (Am)'
    },
    steps: [
      // Compás 1: El motivo inmortal E5 - D#5 - E5 - D#5 - E5 - B4 - D5 - C5 - A4
      { measure: 1, beat: 1, chord: 'N.C.', lyric: 'Mi-', rh: { note: 'E5', finger: 5 }, lh: null, label: 'Motivo (Mi5)' },
      { measure: 1, beat: 2, chord: '', lyric: '-Re#-', rh: { note: 'D#5', finger: 4 }, lh: null, label: 'Re#5 (Tecla Negra)' },
      { measure: 1, beat: 3, chord: '', lyric: '-Mi-', rh: { note: 'E5', finger: 5 }, lh: null, label: 'Mi5' },
      { measure: 1, beat: 1, chord: '', lyric: '-Re#-', rh: { note: 'D#5', finger: 4 }, lh: null, label: 'Re#5 (Tecla Negra)' },
      { measure: 1, beat: 2, chord: '', lyric: '-Mi-', rh: { note: 'E5', finger: 5 }, lh: null, label: 'Mi5' },
      { measure: 1, beat: 3, chord: '', lyric: '-Si-', rh: { note: 'B4', finger: 2 }, lh: null, label: 'Si4' },
      { measure: 1, beat: 1, chord: '', lyric: '-Re-', rh: { note: 'D5', finger: 4 }, lh: null, label: 'Re5' },
      { measure: 1, beat: 2, chord: '', lyric: '-Do-', rh: { note: 'C5', finger: 3 }, lh: null, label: 'Do5' },
      { measure: 1, beat: 3, chord: 'Am (La m)', lyric: '¡La!', rh: { note: 'A4', finger: 1 }, lh: { note: 'A3', finger: 5 }, label: 'Am (La4 + Bajo La3)' },

      // Compás 2: Respuesta sobre La menor y puente a Mi Mayor (C4 - E4 - A4 - B4)
      { measure: 2, beat: 1, chord: 'Am (La m)', lyric: 'Do-', rh: { note: 'C4', finger: 1 }, lh: { note: 'E3', finger: 2 }, label: 'Puente Am (Do4)' },
      { measure: 2, beat: 2, chord: '', lyric: '-Mi-', rh: { note: 'E4', finger: 2 }, lh: { note: 'A3', finger: 1 }, label: 'Mi4' },
      { measure: 2, beat: 3, chord: '', lyric: '-La-', rh: { note: 'A4', finger: 4 }, lh: null, label: 'La4' },
      { measure: 2, beat: 1, chord: 'E (Mi M)', lyric: '¡Si!', rh: { note: 'B4', finger: 5 }, lh: { note: 'E3', finger: 5 }, label: 'E Mayor (Si4 + Bajo Mi3)' },
      { measure: 2, beat: 2, chord: '', lyric: 'Mi-', rh: { note: 'E4', finger: 1 }, lh: { note: 'G#3', finger: 2 }, label: 'Mi4 + Sol#3' },
      { measure: 2, beat: 3, chord: '', lyric: '-Sol#-', rh: { note: 'G#4', finger: 2 }, lh: null, label: 'Sol#4 (Tecla Negra)' },
      { measure: 2, beat: 1, chord: '', lyric: '-Si-', rh: { note: 'B4', finger: 3 }, lh: null, label: 'Si4' },
      { measure: 2, beat: 2, chord: 'Am (La m)', lyric: '¡Do!', rh: { note: 'C5', finger: 4 }, lh: { note: 'A3', finger: 5 }, label: 'Resolución a Do5 (Am)' },
      { measure: 2, beat: 3, chord: '', lyric: 'Mi...', rh: { note: 'E4', finger: 1 }, lh: { note: 'E3', finger: 2 }, label: 'Enlace Mi4' },

      // Compás 3: Segunda vuelta del motivo principal
      { measure: 3, beat: 1, chord: 'N.C.', lyric: 'Mi-', rh: { note: 'E5', finger: 5 }, lh: null, label: 'Motivo 2 (Mi5)' },
      { measure: 3, beat: 2, chord: '', lyric: '-Re#-', rh: { note: 'D#5', finger: 4 }, lh: null, label: 'Re#5 (Tecla Negra)' },
      { measure: 3, beat: 3, chord: '', lyric: '-Mi-', rh: { note: 'E5', finger: 5 }, lh: null, label: 'Mi5' },
      { measure: 3, beat: 1, chord: '', lyric: '-Re#-', rh: { note: 'D#5', finger: 4 }, lh: null, label: 'Re#5' },
      { measure: 3, beat: 2, chord: '', lyric: '-Mi-', rh: { note: 'E5', finger: 5 }, lh: null, label: 'Mi5' },
      { measure: 3, beat: 3, chord: '', lyric: '-Si-', rh: { note: 'B4', finger: 2 }, lh: null, label: 'Si4' },
      { measure: 3, beat: 1, chord: '', lyric: '-Re-', rh: { note: 'D5', finger: 4 }, lh: null, label: 'Re5' },
      { measure: 3, beat: 2, chord: '', lyric: '-Do-', rh: { note: 'C5', finger: 3 }, lh: null, label: 'Do5' },
      { measure: 3, beat: 3, chord: 'Am (La m)', lyric: '¡La!', rh: { note: 'A4', finger: 1 }, lh: { note: 'A3', finger: 5 }, label: 'Am (La4 + Bajo La3)' },

      // Compás 4: Cadencia final clásica hacia La menor (C4 - E4 - A4 - B4 -> E4 - C5 - B4 - A4)
      { measure: 4, beat: 1, chord: 'Am (La m)', lyric: 'Do-', rh: { note: 'C4', finger: 1 }, lh: { note: 'E3', finger: 2 }, label: 'Do4' },
      { measure: 4, beat: 2, chord: '', lyric: '-Mi-', rh: { note: 'E4', finger: 2 }, lh: { note: 'A3', finger: 1 }, label: 'Mi4' },
      { measure: 4, beat: 3, chord: '', lyric: '-La-', rh: { note: 'A4', finger: 4 }, lh: null, label: 'La4' },
      { measure: 4, beat: 1, chord: 'E (Mi M)', lyric: '¡Si!', rh: { note: 'B4', finger: 5 }, lh: { note: 'E3', finger: 5 }, label: 'Si4 (Dominante E)' },
      { measure: 4, beat: 2, chord: '', lyric: 'Mi-', rh: { note: 'E4', finger: 1 }, lh: { note: 'G#3', finger: 2 }, label: 'Mi4' },
      { measure: 4, beat: 3, chord: '', lyric: '-Do-', rh: { note: 'C5', finger: 4 }, lh: null, label: 'Do5' },
      { measure: 4, beat: 1, chord: '', lyric: '-Si-', rh: { note: 'B4', finger: 3 }, lh: null, label: 'Si4' },
      { measure: 4, beat: 2, chord: 'Am (La m)', lyric: '¡La!', rh: { note: 'A4', finger: 2 }, lh: { note: 'A3', finger: 5 }, label: 'Cadencia Final (La)' }
    ]
  },
  pop: {
    title: 'Progresión Pop Universal (C - G - Am - F con Inversiones)',
    meter: 4,
    defaultBpm: 76,
    verses: {
      1: '🎹 Compás 1 [C]: Estado Fundamental Do4 - Mi4 - Sol4 - Mi4',
      2: '🎹 Compás 2 [G/B]: 1ª Inversión Si3 - Re4 - Sol4 (Sol4 es nota pivote)',
      3: '🎹 Compás 3 [Am/C]: 1ª Inversión Do4 - Mi4 - La4 (Do4 y Mi4 pivotes)',
      4: '🎹 Compás 4 [F/C]: 2ª Inversión Do4 - Fa4 - La4 (Enlace sin saltos)'
    },
    steps: [
      { measure: 1, beat: 1, chord: 'C (Do)', lyric: 'Do', rh: { note: 'C4', finger: 1 }, lh: { note: 'C3', finger: 5 }, label: 'C (Do)' },
      { measure: 1, beat: 2, chord: '', lyric: 'Mi', rh: { note: 'E4', finger: 3 }, lh: null, label: 'C' },
      { measure: 1, beat: 3, chord: '', lyric: 'Sol', rh: { note: 'G4', finger: 5 }, lh: null, label: 'C' },
      { measure: 1, beat: 4, chord: '', lyric: 'Mi', rh: { note: 'E4', finger: 3 }, lh: null, label: 'C' },

      { measure: 2, beat: 1, chord: 'G (1ª Inv)', lyric: 'Si', rh: { note: 'B3', finger: 1 }, lh: { note: 'G3', finger: 1 }, label: 'G (1ª Inv)' },
      { measure: 2, beat: 2, chord: '', lyric: 'Re', rh: { note: 'D4', finger: 2 }, lh: null, label: 'G' },
      { measure: 2, beat: 3, chord: '', lyric: 'Sol', rh: { note: 'G4', finger: 5 }, lh: null, label: 'G (Pivote Sol)' },
      { measure: 2, beat: 4, chord: '', lyric: 'Re', rh: { note: 'D4', finger: 2 }, lh: null, label: 'G' },

      { measure: 3, beat: 1, chord: 'Am (1ª Inv)', lyric: 'Do', rh: { note: 'C4', finger: 1 }, lh: { note: 'A3', finger: 2 }, label: 'Am (1ª Inv)' },
      { measure: 3, beat: 2, chord: '', lyric: 'Mi', rh: { note: 'E4', finger: 2 }, lh: null, label: 'Am' },
      { measure: 3, beat: 3, chord: '', lyric: 'La', rh: { note: 'A4', finger: 5 }, lh: null, label: 'Am' },
      { measure: 3, beat: 4, chord: '', lyric: 'Mi', rh: { note: 'E4', finger: 2 }, lh: null, label: 'Am' },

      { measure: 4, beat: 1, chord: 'F (2ª Inv)', lyric: 'Do', rh: { note: 'C4', finger: 1 }, lh: { note: 'F3', finger: 4 }, label: 'F (2ª Inv)' },
      { measure: 4, beat: 2, chord: '', lyric: 'Fa', rh: { note: 'F4', finger: 3 }, lh: null, label: 'F (Pivote Do)' },
      { measure: 4, beat: 3, chord: '', lyric: 'La', rh: { note: 'A4', finger: 5 }, lh: null, label: 'F' },
      { measure: 4, beat: 4, chord: '', lyric: 'Fa', rh: { note: 'F4', finger: 3 }, lh: null, label: 'F' }
    ]
  },
  greensleeves: {
    title: 'Greensleeves (Vals 3/4 - Semana 3)',
    meter: 3,
    defaultBpm: 68,
    verses: {
      1: '🍃 "Ay, mi a-mor, me hiciste mal..."',
      2: '🍃 "...echándome con desdén sin fin..."',
      3: '🍃 "...siem-pre te a-mé con de-vo-ción..."',
      4: '🍃 "...tú e-res mi luz y mi jar-dín."'
    },
    steps: [
      { measure: 1, beat: 1, chord: 'Am (La m)', lyric: 'Ay,', rh: { note: 'A4', finger: 4 }, lh: { note: 'A3', finger: 2 }, label: 'Am (1-2-3)' },
      { measure: 1, beat: 2, chord: '', lyric: 'mi a-', rh: { note: 'C5', finger: 5 }, lh: { note: 'E3', finger: 5 }, label: 'Am' },
      { measure: 1, beat: 3, chord: '', lyric: '-mor,', rh: { note: 'D5', finger: 5 }, lh: null, label: 'Am' },

      { measure: 2, beat: 1, chord: 'C (Do)', lyric: 'sin', rh: { note: 'E5', finger: 5 }, lh: { note: 'C3', finger: 5 }, label: 'C (1-2-3)' },
      { measure: 2, beat: 2, chord: '', lyric: 'com-', rh: { note: 'D5', finger: 4 }, lh: { note: 'G3', finger: 1 }, label: 'C' },
      { measure: 2, beat: 3, chord: '', lyric: '-pa-sión,', rh: { note: 'C5', finger: 3 }, lh: null, label: 'C' },

      { measure: 3, beat: 1, chord: 'G (Sol)', lyric: 'te', rh: { note: 'B4', finger: 2 }, lh: { note: 'G3', finger: 1 }, label: 'G (1-2-3)' },
      { measure: 3, beat: 2, chord: '', lyric: 'di', rh: { note: 'G4', finger: 1 }, lh: { note: 'D3', finger: 4 }, label: 'G' },
      { measure: 3, beat: 3, chord: '', lyric: 'mi', rh: { note: 'A4', finger: 2 }, lh: null, label: 'G' },

      { measure: 4, beat: 1, chord: 'Em (Mi m)', lyric: 'co-', rh: { note: 'B4', finger: 3 }, lh: { note: 'E3', finger: 5 }, label: 'Em → Am' },
      { measure: 4, beat: 2, chord: 'Am (La m)', lyric: '-ra-', rh: { note: 'A4', finger: 2 }, lh: { note: 'A3', finger: 2 }, label: 'Am' },
      { measure: 4, beat: 3, chord: '', lyric: '-zón.', rh: { note: 'A4', finger: 2 }, lh: null, label: 'Am' }
    ]
  },
  liveband: {
    title: 'Sunset Pulse (Desafío Semana 4 - Arpegios & Live Band)',
    meter: 4,
    defaultBpm: 88,
    verses: {
      1: '🌆 Compás 1 [C]: Arpegio Ascendente Do4 - Mi4 - Sol4 - Do5',
      2: '🌆 Compás 2 [G]: Pulso Rítmico Si4 - Sol4 - Re4 - Sol4',
      3: '🌆 Compás 3 [Am]: Caída Melódica La4 - Mi4 - Do4 - Mi4',
      4: '🌆 Compás 4 [F → G]: Clímax Fa4 - La4 - Do5 - Sol4'
    },
    steps: [
      { measure: 1, beat: 1, chord: 'C (Do)', lyric: 'Do4', rh: { note: 'C4', finger: 1 }, lh: { note: 'C3', finger: 5 }, label: 'C Arpegio' },
      { measure: 1, beat: 2, chord: '', lyric: 'Mi4', rh: { note: 'E4', finger: 2 }, lh: { note: 'G3', finger: 1 }, label: 'C' },
      { measure: 1, beat: 3, chord: '', lyric: 'Sol4', rh: { note: 'G4', finger: 3 }, lh: null, label: 'C' },
      { measure: 1, beat: 4, chord: '', lyric: 'Do5', rh: { note: 'C5', finger: 5 }, lh: null, label: 'C 8va' },

      { measure: 2, beat: 1, chord: 'G (Sol)', lyric: 'Si4', rh: { note: 'B4', finger: 5 }, lh: { note: 'G3', finger: 1 }, label: 'G Groove' },
      { measure: 2, beat: 2, chord: '', lyric: 'Sol4', rh: { note: 'G4', finger: 3 }, lh: { note: 'D3', finger: 4 }, label: 'G' },
      { measure: 2, beat: 3, chord: '', lyric: 'Re4', rh: { note: 'D4', finger: 1 }, lh: null, label: 'G' },
      { measure: 2, beat: 4, chord: '', lyric: 'Sol4', rh: { note: 'G4', finger: 3 }, lh: null, label: 'G' },

      { measure: 3, beat: 1, chord: 'Am (La m)', lyric: 'La4', rh: { note: 'A4', finger: 5 }, lh: { note: 'A3', finger: 2 }, label: 'Am Pulse' },
      { measure: 3, beat: 2, chord: '', lyric: 'Mi4', rh: { note: 'E4', finger: 3 }, lh: { note: 'E3', finger: 5 }, label: 'Am' },
      { measure: 3, beat: 3, chord: '', lyric: 'Do4', rh: { note: 'C4', finger: 1 }, lh: null, label: 'Am' },
      { measure: 3, beat: 4, chord: '', lyric: 'Mi4', rh: { note: 'E4', finger: 3 }, lh: null, label: 'Am' },

      { measure: 4, beat: 1, chord: 'F (Fa)', lyric: 'Fa4', rh: { note: 'F4', finger: 2 }, lh: { note: 'F3', finger: 4 }, label: 'F Clímax' },
      { measure: 4, beat: 2, chord: '', lyric: 'La4', rh: { note: 'A4', finger: 4 }, lh: { note: 'C3', finger: 5 }, label: 'F' },
      { measure: 4, beat: 3, chord: '', lyric: 'Do5', rh: { note: 'C5', finger: 5 }, lh: null, label: 'F' },
      { measure: 4, beat: 4, chord: 'G (Sol)', lyric: 'Sol4', rh: { note: 'G4', finger: 3 }, lh: { note: 'G3', finger: 1 }, label: 'Resolución' }
    ]
  }
};

// ==================== MODO PRINCIPIANTE TOTAL: canción guiada sin teoría ====================
// Usa la frase inicial de "Himno a la Alegría" (SONGS_DB.ode) para que la primera experiencia
// sea tocar una canción real nota por nota, sin jerga de acordes ni cifrado.
const BEGINNER_STEPS = SONGS_DB.ode.steps.map((s) => ({ note: s.rh.note, lyric: s.lyric }));

// ==================== ROADMAP DE 30 DÍAS ====================
const ROADMAP_WEEKS = [
  {
    week: 1,
    title: 'Semana 1: Geografía Teclada, Postura y la Primera Progresión Pop',
    milestones: [
      { id: 'w1d1', days: 'Días 1–2', desc: 'Ajuste postural de banqueta y hombros. Ubicación del Do central (C4) y escala de 5 dedos (C-D-E-F-G) a 60 BPM.', block: 1, action: 'right5' },
      { id: 'w1d3', days: 'Días 3–4', desc: 'Construcción de las tríadas fundamentales C, G, Am y F con digitación 1-3-5 en mano derecha.', block: 2, action: 'triads' },
      { id: 'w1d5', days: 'Días 5–6', desc: 'Ejecución de la progresión pop universal (C - G - Am - F) a 4 tiempos, añadiendo bajo en mano izquierda.', block: 3, action: 'pop' },
      { id: 'w1d7', days: 'Día 7', desc: 'Graduación Semana 1: Interpretación completa del "Himno a la Alegría" manteniendo el metrónomo continuo.', block: 3, action: 'ode' }
    ]
  },
  {
    week: 2,
    title: 'Semana 2: Tríadas Completas, Inversiones y Métodos de Estudio Profesional',
    milestones: [
      { id: 'w2d8', days: 'Días 8–9', desc: 'Incorporación de Re menor (Dm) y Mi menor (Em). Transiciones mediante notas comunes entre C, Am y F.', block: 2, action: 'smart' },
      { id: 'w2d10', days: 'Días 10–11', desc: 'Ejercicios del Paso del Pulgar (Thumb Tuck) para unir la escala de 8 notas y acordes arpegiados.', block: 2, action: 'thumb' },
      { id: 'w2d12', days: 'Días 12–13', desc: 'Implementación del Modo Bucle (Looping): aislar compases 1–2 o 3–4 y repetirlos a tempo controlado.', block: 3, action: 'loop' },
      { id: 'w2d14', days: 'Día 14', desc: 'Graduación Semana 2: Canción pop completa utilizando acompañamiento de acordes invertidos sin saltos.', block: 3, action: 'pop' }
    ]
  },
  {
    week: 3,
    title: 'Semana 3: Lectura Dual, Coordinación Rítmica y Movimiento Contrario',
    milestones: [
      { id: 'w3d15', days: 'Días 15–16', desc: 'Lectura dual en pantalla combinando Piano Roll con la ubicación de notas en Clave de Sol (FACE) y Fa.', block: 1, action: 'boss' },
      { id: 'w3d17', days: 'Días 17–18', desc: 'Trabajo de métricas en compás 4/4 y compás de vals 3/4 con conteo rítmico en voz alta.', block: 3, action: 'greensleeves' },
      { id: 'w3d19', days: 'Días 19–20', desc: 'Independencia motora mediante la escala en Movimiento Contrario partiendo del Do central hacia afuera.', block: 2, action: 'contrary' },
      { id: 'w3d21', days: 'Día 21', desc: 'Graduación Semana 3: Interpretación de "Greensleeves" en 3/4, primero manos separadas y luego ambas.', block: 3, action: 'greensleeves' }
    ]
  },
  {
    week: 4,
    title: 'Semana 4: Arpegios, Expresión Dinámica y Desafío "Live Band"',
    milestones: [
      { id: 'w4d22', days: 'Días 22–23', desc: 'Extensión de arpegios y fortalecimiento de los dedos 4 y 5 con uniformidad dinámica.', block: 3, action: 'liveband' },
      { id: 'w4d24', days: 'Días 24–25', desc: 'Trabajo de articulación: alternar toque ligado (legato con pedal) y separado (staccato).', block: 2, action: 'triads' },
      { id: 'w4d26', days: 'Días 26–27', desc: 'Integración con pistas de acompañamiento multipista (Backing Tracks), silenciando el piano guía.', block: 4, action: 'jam' },
      { id: 'w4d28', days: 'Días 28–30', desc: 'Gran Desafío Final: Set de 2 canciones completas a 100% tempo + Jam Session con banda completa.', block: 4, action: 'jam' }
    ]
  }
];

// ==================== ESTADO GLOBAL DE LA APLICACIÓN ====================
const state = {
  inputMode: 'keyboard',
  bandStyle: 'lofi',
  activeBlock: 1,
  timerSeconds: 300,
  timerRunning: false,
  timerInterval: null,

  xp: Number(localStorage.getItem('kp_xp') || 120),
  streak: Number(localStorage.getItem('kp_streak') || 0),
  unlockedBadges: new Set(JSON.parse(localStorage.getItem('kp_badges') || '["c4"]')),
  completedMilestones: new Set(JSON.parse(localStorage.getItem('kp_milestones') || '["w1d1"]')),

  // Configuración musical
  bpm: 60,
  meter: 4,
  currentBeat: 1,
  metronomeActive: false,
  metroTimer: null,
  sustain: true,
  showMnemonic: true,
  showKeyLabels: true,

  // Mezclador
  tracks: {
    drums: { active: true, vol: 0.75 },
    bass: { active: true, vol: 0.80 },
    pad: { active: true, vol: 0.65 },
    guide: { active: true, vol: 0.85 }
  },

  // Bloque 1
  b1Mode: 'right5',
  b1Sequence: [],
  b1Index: 0,
  recentIntervals: [],
  lastNoteTimestamp: 0,

  // Bloque 2
  b2Mode: 'triads',
  selectedChord: 'C',
  selectedInversion: 0,
  testedChords: new Set(['C']),

  // Bloque 3
  selectedSong: 'ode',
  handMode: 'both',
  loopMode: 'all',
  songPlaying: false,
  songStepIndex: 0,
  loopRepCount: 0,

  // Bloque 4 (Jam Session)
  jamRunning: false,
  jamBarIndex: 0,
  isRecording: false,
  recordedNotes: [],
  recordStartTime: 0,

  // Notas activas y elementos visuales
  pressedNotes: new Set(),
  targetRightNotes: new Map(), // noteId -> finger
  targetLeftNotes: new Map(),  // noteId -> finger
  pivotNoteId: null,
  visualRipples: []
};

// ==================== MOTOR DE AUDIO WEB AUDIO API ====================
let audioCtx = null;
let micStream = null;
let micAnalyser = null;
let micRafId = null;

function ensureAudio() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playFreqNote(freq, velocity = 0.85, duration = 0.9, isGuide = false) {
  ensureAudio();

  const now = audioCtx.currentTime;
  const masterGain = audioCtx.createGain();
  const filter = audioCtx.createBiquadFilter();

  // Timbre cálido de piano híbrido sensible a la velocidad (piano -> forte)
  const osc1 = audioCtx.createOscillator();
  const osc2 = audioCtx.createOscillator();
  osc1.type = 'triangle';
  osc2.type = 'sine';

  osc1.frequency.setValueAtTime(freq, now);
  osc2.frequency.setValueAtTime(freq * 2, now);

  const osc2Gain = audioCtx.createGain();
  osc2Gain.gain.setValueAtTime(0.12 + velocity * 0.14, now);

  filter.type = 'lowpass';
  const cutoff = Math.min(6200, freq * (4 + velocity * 5));
  filter.frequency.setValueAtTime(cutoff, now);

  const releaseTime = state.sustain ? duration * 1.45 : duration * 0.45;
  const finalVol = isGuide ? state.tracks.guide.vol * 0.45 : Math.max(0.08, velocity) * 0.45;

  masterGain.gain.setValueAtTime(0.001, now);
  masterGain.gain.linearRampToValueAtTime(finalVol, now + 0.01);
  masterGain.gain.exponentialRampToValueAtTime(finalVol * 0.35, now + 0.18);
  masterGain.gain.exponentialRampToValueAtTime(0.0008, now + releaseTime);

  osc1.connect(filter);
  osc2.connect(osc2Gain);
  osc2Gain.connect(filter);
  filter.connect(masterGain);
  masterGain.connect(audioCtx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + releaseTime + 0.05);
  osc2.stop(now + releaseTime + 0.05);
}

function playPianoNote(noteId, velocity = 0.85, duration = 0.9, isGuide = false) {
  const noteObj = NOTE_BY_ID[noteId];
  if (!noteObj) return;
  playFreqNote(noteObj.freq, velocity, duration, isGuide);
}

// Sonidos de Batería, Bajo, Pad y Metrónomo para el Backing Track
function playMetronomeClick(isDownbeat) {
  if (!state.metronomeActive && !state.songPlaying && !state.jamRunning) return;
  ensureAudio();
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(isDownbeat ? 1150 : 760, now);
  gain.gain.setValueAtTime(0.14, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.05);
}

function playDrumHit(beatIndex) {
  if (!state.tracks.drums.active || state.tracks.drums.vol <= 0.01) return;
  ensureAudio();
  const now = audioCtx.currentTime;
  const vol = state.tracks.drums.vol * 0.35;

  if (beatIndex === 1 || beatIndex === 3) {
    // Bombo (Kick)
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.11);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  } else {
    // Caja / Rimshot suave en tiempos 2 y 4
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(290, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.07);
    gain.gain.setValueAtTime(vol * 0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }
}

function playBassAndPad(rootNoteId, chordNotes = []) {
  ensureAudio();
  const now = audioCtx.currentTime;
  const rootObj = NOTE_BY_ID[rootNoteId];

  // Bajo
  if (rootObj && state.tracks.bass.active && state.tracks.bass.vol > 0.01) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = state.bandStyle === 'synthwave' ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(rootObj.freq * 0.5, now); // 1 octava grave

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);

    const v = state.tracks.bass.vol * 0.28;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(v, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.7);
  }

  // Pad Armónico
  if (chordNotes.length && state.tracks.pad.active && state.tracks.pad.vol > 0.01) {
    chordNotes.forEach((nId) => {
      const nObj = NOTE_BY_ID[nId];
      if (!nObj) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = state.bandStyle === 'epic' ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(nObj.freq, now);

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, now);

      const v = state.tracks.pad.vol * 0.08;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(v, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.4);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 1.45);
    });
  }
}

// ==================== CONSTRUCCIÓN DEL TECLADO INTERACTIVO Y AJUSTE DE NÚMERO DE TECLAS ====================
function applyKeyboardRange(presetKey, customMin, customMax) {
  state.kbPreset = presetKey;
  localStorage.setItem('kp_kb_preset', presetKey);

  if (presetKey === 'custom' && customMin !== undefined && customMax !== undefined) {
    const lo = Math.max(21, Math.min(customMin, customMax));
    const hi = Math.min(108, Math.max(customMin, customMax));
    state.kbMinMidi = lo;
    state.kbMaxMidi = hi;
    localStorage.setItem('kp_kb_min', String(lo));
    localStorage.setItem('kp_kb_max', String(hi));
    NOTES_DATA = computeNotesForPreset('custom', lo, hi);

    const loNote = NOTE_BY_MIDI[lo]?.id || lo;
    const hiNote = NOTE_BY_MIDI[hi]?.id || hi;
    const customLabel = `🎯 Mi Piano (${NOTES_DATA.length} Teclas: ${loNote}–${hiNote})`;
    const optGlobal = document.getElementById('kb-custom-opt');
    const optSyn = document.getElementById('syn-kb-custom-opt');
    if (optGlobal) optGlobal.textContent = customLabel;
    if (optSyn) optSyn.textContent = customLabel;
  } else {
    NOTES_DATA = computeNotesForPreset(presetKey);
  }

  const selGlobal = document.getElementById('global-kb-size');
  const selSyn = document.getElementById('syn-kb-size');
  if (selGlobal && selGlobal.value !== presetKey) selGlobal.value = presetKey;
  if (selSyn && selSyn.value !== presetKey) selSyn.value = presetKey;

  renderPianoKeyboard();
  if (typeof renderSynthesiaKeyboard === 'function') {
    renderSynthesiaKeyboard();
  }
}

function startMidiKeyboardCalibration() {
  state.calibrationStep = 1;
  state.calibFirstMidi = null;
  const btn = document.getElementById('calibrate-midi-kb-btn');
  if (btn) {
    btn.classList.add('active');
    btn.textContent = '🎹 1/2: Toca tu tecla MÁS GRAVE (Izq)...';
  }
  const msg = '🎯 <strong>Auto-Ajuste de Teclado (Paso 1 de 2):</strong> Presiona ahora la tecla <strong>MÁS GRAVE (extremo izquierdo)</strong> de tu piano o controlador MIDI.';
  setCoachMessage(msg);
  const synBanner = document.getElementById('syn-floating-banner');
  if (synBanner) {
    synBanner.style.display = 'block';
    synBanner.innerHTML = msg;
  }
}

function renderPianoKeyboard() {
  const container = document.getElementById('piano-keyboard');
  if (!container) return;
  container.innerHTML = '';

  const whiteNotes = NOTES_DATA.filter((n) => !n.isBlack);
  const totalWhite = whiteNotes.length;
  const isCompact = totalWhite > 22; // 49, 61, 76 u 88 teclas
  const whiteElementsByIndex = {};

  whiteNotes.forEach((note, idx) => {
    const keyEl = document.createElement('div');
    keyEl.className = 'white-key' + (note.isMiddleC ? ' middle-c' : '');
    keyEl.dataset.note = note.id;

    const showOctaveTag = note.id.startsWith('C') || note.isMiddleC || !isCompact;
    keyEl.innerHTML = `
      <span class="key-finger-badge" id="fbadge-${note.id}">1</span>
      <span class="key-note-label">${note.isMiddleC ? '★C4' : showOctaveTag ? note.name : ''}</span>
      <span class="key-solfege-label">${note.solfege}</span>
      ${!isCompact && note.key ? `<span class="key-shortcut">${note.key.toUpperCase()}</span>` : ''}
    `;

    keyEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      handleUserNoteTrigger(note.id, 0.88);
    });

    container.appendChild(keyEl);
    whiteElementsByIndex[note.id] = { el: keyEl, idx };
  });

  // Anclar cada tecla negra directamente al borde derecho de su tecla blanca base (Do->Do#, Re->Re#, Fa->Fa#, Sol->Sol#, La->La#)
  // Esto garantiza que NUNCA haya tecla negra entre Mi-Fa ni entre Si-Do en ninguna resolución de tablet.
  NOTES_DATA.filter((n) => n.isBlack).forEach((bNote) => {
    const baseName = bNote.id.replace('#', '');
    const baseInfo = whiteElementsByIndex[baseName];
    if (!baseInfo) return;

    const bEl = document.createElement('div');
    bEl.className = 'black-key';
    bEl.dataset.note = bNote.id;

    bEl.innerHTML = `
      <span class="key-finger-badge" id="fbadge-${bNote.id}">1</span>
      ${!isCompact ? `<span class="key-note-label">${bNote.name}</span>` : ''}
    `;

    bEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      handleUserNoteTrigger(bNote.id, 0.88);
    });

    baseInfo.el.appendChild(bEl);
  });

  updateKeyboardHighlights();
}

function updateKeyboardHighlights() {
  document.querySelectorAll('.white-key, .black-key').forEach((el) => {
    const noteId = el.dataset.note;
    el.classList.remove('target-rh', 'target-lh', 'target-pivot', 'show-finger');

    const badge = document.getElementById(`fbadge-${noteId}`);
    if (state.pivotNoteId === noteId) {
      el.classList.add('target-pivot');
    } else if (state.targetRightNotes.has(noteId)) {
      el.classList.add('target-rh');
    } else if (state.targetLeftNotes.has(noteId)) {
      el.classList.add('target-lh');
    }

    const finger = state.targetRightNotes.get(noteId) || state.targetLeftNotes.get(noteId);
    if (finger && badge) {
      badge.textContent = finger;
      el.classList.add('show-finger');
    }
  });
}

// ==================== MODO PRINCIPIANTE TOTAL ====================
// Introducción guiada nota-por-nota para quien nunca tocó un piano: sin jerga, sin bloques,
// sin mezclador. Reutiliza el mismo pipeline de entrada (MIDI/teclado PC/micrófono) que ya
// alimenta handleUserNoteTrigger, así que detecta la nota correcta sin importar el dispositivo.
function renderBeginnerMiniKeyboard() {
  const container = document.getElementById('beginner-keyboard-mini');
  if (!container) return;
  container.innerHTML = '';

  const octaveNotes = ALL_PIANO_NOTES.filter((n) => n.midi >= 60 && n.midi <= 72); // C4–C5
  const whiteNotes = octaveNotes.filter((n) => !n.isBlack);
  const whiteElByName = {};

  whiteNotes.forEach((note) => {
    const keyEl = document.createElement('div');
    keyEl.className = 'beginner-key beginner-key-white';
    keyEl.dataset.bnote = note.id;
    keyEl.innerHTML = `<span class="beginner-key-label">${note.solfege}</span>`;
    keyEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      handleUserNoteTrigger(note.id, 0.88);
    });
    container.appendChild(keyEl);
    whiteElByName[note.id] = keyEl;
  });

  octaveNotes.filter((n) => n.isBlack).forEach((bNote) => {
    const baseName = bNote.id.replace('#', '');
    const baseEl = whiteElByName[baseName];
    if (!baseEl) return;
    const bEl = document.createElement('div');
    bEl.className = 'beginner-key beginner-key-black';
    bEl.dataset.bnote = bNote.id;
    bEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      handleUserNoteTrigger(bNote.id, 0.88);
    });
    baseEl.appendChild(bEl);
  });
}

function updateBeginnerProgressDots() {
  const wrap = document.getElementById('beginner-progress-dots');
  if (!wrap) return;
  wrap.innerHTML = BEGINNER_STEPS.map((_, i) =>
    `<span class="beginner-dot${i < state.beginnerStepIndex ? ' filled' : ''}"></span>`
  ).join('');
}

function renderBeginnerStep() {
  const step = BEGINNER_STEPS[state.beginnerStepIndex];
  const titleEl = document.getElementById('beginner-prompt-title');
  const hintEl = document.getElementById('beginner-prompt-hint');
  if (!step || !titleEl) return;

  const noteObj = NOTE_BY_ID[step.note];
  titleEl.textContent = `Toca el ${noteObj.solfege} (${noteObj.name.replace(/\d/, '')})`;
  if (hintEl) {
    hintEl.textContent = state.beginnerStepIndex === 0
      ? 'Busca el grupo de 2 teclas negras: la tecla blanca justo antes es el Do.'
      : `Letra de la canción: "${step.lyric.replace(/-/g, '')}"`;
  }

  document.querySelectorAll('.beginner-key').forEach((el) => {
    el.classList.remove('beginner-target');
    if (el.dataset.bnote === step.note) el.classList.add('beginner-target');
  });
  updateBeginnerProgressDots();
}

function startBeginnerMode() {
  state.beginnerModeActive = true;
  state.beginnerStepIndex = 0;
  const overlay = document.getElementById('beginner-mode-overlay');
  if (overlay) overlay.classList.add('active');
  document.getElementById('beginner-celebration')?.classList.remove('active');
  document.getElementById('beginner-play-view')?.classList.remove('hidden-view');
  renderBeginnerMiniKeyboard();
  renderBeginnerStep();
}

function handleBeginnerNoteInput(noteId) {
  const step = BEGINNER_STEPS[state.beginnerStepIndex];
  if (!step) return;
  const pressedKeyEl = document.querySelector(`.beginner-key[data-bnote="${noteId}"]`);

  if (noteId === step.note) {
    if (pressedKeyEl) {
      pressedKeyEl.classList.add('beginner-correct-flash');
      setTimeout(() => pressedKeyEl.classList.remove('beginner-correct-flash'), 450);
    }
    state.beginnerStepIndex++;
    updateBeginnerProgressDots();
    if (state.beginnerStepIndex >= BEGINNER_STEPS.length) {
      setTimeout(finishBeginnerSong, 500);
    } else {
      setTimeout(renderBeginnerStep, 550);
    }
  } else if (pressedKeyEl) {
    pressedKeyEl.classList.add('beginner-wrong-shake');
    setTimeout(() => pressedKeyEl.classList.remove('beginner-wrong-shake'), 400);
    const hintEl = document.getElementById('beginner-prompt-hint');
    if (hintEl) hintEl.textContent = '¡Casi! Prueba otra vez 🙂';
  }
}

function finishBeginnerSong() {
  document.getElementById('beginner-play-view')?.classList.add('hidden-view');
  document.getElementById('beginner-celebration')?.classList.add('active');
}

function closeBeginnerMode() {
  const isFirstTime = !localStorage.getItem('kp_onboarding_completed');
  state.beginnerModeActive = false;
  localStorage.setItem('kp_onboarding_completed', '1');
  document.getElementById('beginner-mode-overlay')?.classList.remove('active');

  // A quien recién hace la introducción guiada le mostramos primero la Vista Simple
  // del Estudio (sin mezclador/metrónomo/pestañas avanzadas). No afecta a usuarios
  // que ya usaban la app antes de este cambio.
  if (isFirstTime && localStorage.getItem('kp_simple_view') === null) {
    state.simpleViewActive = true;
    localStorage.setItem('kp_simple_view', '1');
    applyViewMode();
  }
}

// ==================== VISTA SIMPLE DEL ESTUDIO ====================
// Oculta mezclador, metrónomo, logros, subnav y el selector de sub-modos del Bloque 1,
// dejando solo: instrucción del Coach, teclado y visor de progreso. Reutiliza el mismo
// estado/lógica de ejercicios existente — no duplica nada, solo oculta paneles por CSS.
function applyViewMode() {
  document.body.classList.toggle('simple-view', !!state.simpleViewActive);
  const btn = document.getElementById('view-mode-toggle-btn');
  if (btn) btn.textContent = state.simpleViewActive ? '🖥️ Vista Completa' : '👁️ Vista Simple';
}

// ==================== DISPARO DE NOTAS DEL USUARIO ====================
function handleUserNoteTrigger(noteId, velocity = 0.9, holdMode = false) {
  const noteObj = NOTE_BY_ID[noteId];
  if (!noteObj) return;

  playPianoNote(noteId, velocity, 0.85, false);

  // Si el usuario está en Modo Principiante Total, todo el flujo normal queda en pausa
  if (state.beginnerModeActive) {
    handleBeginnerNoteInput(noteId);
    return;
  }

  // Si el usuario está en modo Auto-Calibración de su teclado físico MIDI (Paso 1 o 2)
  if (state.calibrationStep === 1) {
    state.calibFirstMidi = noteObj.midi;
    state.calibrationStep = 2;
    const btn = document.getElementById('calibrate-midi-kb-btn');
    if (btn) btn.textContent = `🎹 2/2: Toca tu tecla MÁS AGUDA (Der)...`;
    const msg = `✅ Tecla grave detectada: <strong>${noteObj.id} (${noteObj.solfege})</strong>. Ahora presiona la tecla <strong>MÁS AGUDA (extremo derecho)</strong> de tu piano.`;
    setCoachMessage(msg);
    const synBanner = document.getElementById('syn-floating-banner');
    if (synBanner) synBanner.innerHTML = msg;
    return;
  } else if (state.calibrationStep === 2) {
    const lo = Math.min(state.calibFirstMidi, noteObj.midi);
    const hi = Math.max(state.calibFirstMidi, noteObj.midi);
    state.calibrationStep = 0;
    const btn = document.getElementById('calibrate-midi-kb-btn');
    if (btn) {
      btn.classList.remove('active');
      btn.textContent = '🎯 Auto-Ajustar con mi Piano';
    }
    if (hi - lo >= 11) {
      applyKeyboardRange('custom', lo, hi);
      const loId = NOTE_BY_MIDI[lo]?.id || lo;
      const hiId = NOTE_BY_MIDI[hi]?.id || hi;
      const doneMsg = `🎉 <strong>¡Teclado Ajustado a tu Equipo!</strong> Mostrando exactamente <strong>${NOTES_DATA.length} teclas (${loId} a ${hiId})</strong>.`;
      setCoachMessage(doneMsg);
      const synBanner = document.getElementById('syn-floating-banner');
      if (synBanner) synBanner.innerHTML = doneMsg;
    }
    return;
  }

  // Animación en tecla física/virtual
  const keyEl = document.querySelector(`[data-note="${noteId}"]`);
  if (keyEl) {
    keyEl.classList.add('active-press');
    if (!holdMode) {
      setTimeout(() => keyEl.classList.remove('active-press'), 220);
    }
  }

  state.pressedNotes.add(noteId);
  if (!holdMode) {
    setTimeout(() => state.pressedNotes.delete(noteId), 380);
  }

  // Efecto visual en Canvas Dual
  state.visualRipples.push({
    noteId,
    createdAt: performance.now(),
    color: noteObj.hand === 'lh' ? '#ff4d94' : '#00f2fe'
  });

  // Si estamos en Onboarding y toca C4
  if (noteId === 'C4') {
    const c4Status = document.getElementById('onboarding-c4-status');
    if (c4Status) {
      c4Status.textContent = '✅ ¡Do Central (C4 · 261.63 Hz) Localizado con Éxito!';
      c4Status.classList.add('found');
    }
    unlockBadge('c4');
  }

  // Si está grabando en Jam Session
  if (state.isRecording) {
    state.recordedNotes.push({
      noteId,
      timeOffset: performance.now() - state.recordStartTime
    });
  }

  // Evaluar progreso según el bloque activo
  evaluatePedagogicalHit(noteId);

  // Enviar pulso al Modo Juego Cascada Synthesia si está activo
  if (typeof handleSynthesiaNoteHit === 'function') {
    handleSynthesiaNoteHit(noteId);
  }
  if (!holdMode && typeof handleSynthesiaNoteRelease === 'function') {
    setTimeout(() => handleSynthesiaNoteRelease(noteId), 240);
  }
}

function handleUserNoteRelease(noteId) {
  state.pressedNotes.delete(noteId);
  const keyEl = document.querySelector(`[data-note="${noteId}"]`);
  if (keyEl) {
    keyEl.classList.remove('active-press');
  }
  if (typeof handleSynthesiaNoteRelease === 'function') {
    handleSynthesiaNoteRelease(noteId);
  }
}

function evaluatePedagogicalHit(noteId) {
  const feedbackEl = document.getElementById('accuracy-feedback');
  const noteObj = NOTE_BY_ID[noteId];

  // Medir uniformidad rítmica
  const now = performance.now();
  if (state.lastNoteTimestamp > 0) {
    const delta = now - state.lastNoteTimestamp;
    if (delta > 150 && delta < 2200) {
      state.recentIntervals.push(delta);
      if (state.recentIntervals.length > 6) state.recentIntervals.shift();
      if (state.recentIntervals.length >= 3) {
        const avg = state.recentIntervals.reduce((a, b) => a + b, 0) / state.recentIntervals.length;
        const variance = state.recentIntervals.reduce((acc, v) => acc + Math.abs(v - avg), 0) / state.recentIntervals.length;
        const score = Math.max(65, Math.min(99, Math.round(100 - (variance / avg) * 45)));
        document.getElementById('evenness-fill').style.width = `${score}%`;
        document.getElementById('evenness-val').textContent = `${score}%`;
      }
    }
  }
  state.lastNoteTimestamp = now;

  // Bloque 1 o secuencias paso a paso en Bloque 2
  if (state.activeBlock === 1 || (state.activeBlock === 2 && (state.b2Mode === 'thumb' || state.b2Mode === 'contrary'))) {
    const currentStep = state.b1Sequence[state.b1Index];
    if (!currentStep) return;

    if (currentStep.notes.includes(noteId)) {
      feedbackEl.textContent = `🟢 ¡Exacto! ${noteObj.name} (${noteObj.solfege}) · Dedo ${currentStep.finger}`;
      feedbackEl.style.color = '#10b981';
      addXP(10);

      state.b1Index++;
      if (state.b1Index >= state.b1Sequence.length) {
        state.b1Index = 0;
        addXP(40);
        unlockBadge('fivefingers');
        setCoachMessage('🎉 ¡Secuencia completada con éxito! Mantén las muñecas elásticas y repite buscando un sonido aún más parejo.');
      }
      syncSequenceTargets();
    } else {
      feedbackEl.textContent = `🟡 Tocaste ${noteObj.name} (${noteObj.solfege}) · Buscamos ${currentStep.label}`;
      feedbackEl.style.color = '#f59e0b';
    }
    return;
  }

  // Bloque 2: Detección Polifónica de Tríadas en Vivo
  if (state.activeBlock === 2) {
    const targetTriadNotes = [...state.targetRightNotes.keys()];
    const allTriadPressed =
      targetTriadNotes.length > 0 && targetTriadNotes.every((tNote) => state.pressedNotes.has(tNote));

    if (allTriadPressed) {
      feedbackEl.textContent = `🔥 ¡TRÍADA COMPLETA DETECTADA: ${TRIADS_DB[state.selectedChord].title}!`;
      feedbackEl.style.color = '#10b981';
      addXP(25);
      unlockBadge('chords');

      // Si está en Modo Conexión SmartChords, avanzar automáticamente por C -> G -> Am -> F
      if (state.b2Mode === 'smart') {
        const popOrder = ['C', 'G', 'Am', 'F'];
        const nextIdx = (popOrder.indexOf(state.selectedChord) + 1) % popOrder.length;
        const nextChord = popOrder[nextIdx];
        setTimeout(() => {
          state.selectedChord = nextChord;
          const smartInvMap = { C: 0, G: 1, Am: 0, F: 2 };
          state.selectedInversion = smartInvMap[nextChord] ?? 0;
          applyChordSelection(false);
          setCoachMessage(`✨ ¡Excelente enlace! Ahora conecta hacia <strong>${TRIADS_DB[nextChord].title}</strong> manteniendo la nota pivote verde.`);
        }, 550);
      }
    } else if (state.targetRightNotes.has(noteId) || state.targetLeftNotes.has(noteId)) {
      feedbackEl.textContent = `🟢 Nota del acorde ${state.selectedChord}: ${noteObj.name} (${noteObj.solfege})`;
      feedbackEl.style.color = '#10b981';
      addXP(5);
    } else {
      feedbackEl.textContent = `🎵 Explorando: ${noteObj.name} (${noteObj.solfege})`;
      feedbackEl.style.color = '#00f2fe';
    }
    return;
  }

  // Bloque 3: Avance Interactivo Paso a Paso cuando tocas la nota objetivo en tu piano USB
  if (state.activeBlock === 3 && !state.songPlaying) {
    if (state.targetRightNotes.has(noteId) || state.targetLeftNotes.has(noteId)) {
      feedbackEl.textContent = `🟢 ¡Paso Correcto! ${noteObj.name} (${noteObj.solfege})`;
      feedbackEl.style.color = '#10b981';
      addXP(12);

      const song = SONGS_DB[state.selectedSong];
      if (song) {
        let minIdx = 0;
        let maxIdx = song.steps.length - 1;
        if (state.loopMode === 'm12') {
          maxIdx = song.steps.findIndex((s) => s.measure > 2) - 1;
          if (maxIdx < 0) maxIdx = song.steps.length - 1;
        } else if (state.loopMode === 'm34') {
          minIdx = song.steps.findIndex((s) => s.measure >= 3);
          if (minIdx < 0) minIdx = 0;
        }
        state.songStepIndex++;
        if (state.songStepIndex > maxIdx || state.songStepIndex < minIdx) {
          state.songStepIndex = minIdx;
          state.loopRepCount++;
          document.getElementById('loop-rep-count').textContent = state.loopRepCount;
          unlockBadge('loop');
        }
        loadSongTargetStep();
      }
      return;
    }
  }

  // Bloque 3 (en reproducción) o Bloque 4
  feedbackEl.textContent = `🎹 Sonando: ${noteObj.name} (${noteObj.solfege} · ${Math.round(noteObj.freq)} Hz)`;
  feedbackEl.style.color = '#00f2fe';
  addXP(4);
}

// ==================== BLOQUE 1 & EJERCICIOS DE SECUENCIA ====================
function loadBlock1Exercise(mode) {
  state.b1Mode = mode;
  state.b1Index = 0;
  state.pivotNoteId = null;

  document.querySelectorAll('[data-b1-mode]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.b1Mode === mode);
  });

  // Ocultar/mostrar etiquetas en Boss Fight
  const kb = document.getElementById('piano-keyboard');
  if (mode === 'boss') {
    kb.classList.add('hide-labels');
    setCoachMessage('🔥 BOSS FIGHT DE CALENTAMIENTO: Etiquetas ocultas. Confía en los grupos de 2 y 3 teclas negras y guía tu oído de Do4 a Sol4.');
  } else {
    if (state.showKeyLabels) kb.classList.remove('hide-labels');
  }

  if (mode === 'left5') {
    state.b1Sequence = [
      { notes: ['C3'], finger: 5, label: 'C3 (Do)', hand: 'lh' },
      { notes: ['D3'], finger: 4, label: 'D3 (Re)', hand: 'lh' },
      { notes: ['E3'], finger: 3, label: 'E3 (Mi)', hand: 'lh' },
      { notes: ['F3'], finger: 2, label: 'F3 (Fa)', hand: 'lh' },
      { notes: ['G3'], finger: 1, label: 'G3 (Sol)', hand: 'lh' },
      { notes: ['F3'], finger: 2, label: 'F3 (Fa)', hand: 'lh' },
      { notes: ['E3'], finger: 3, label: 'E3 (Mi)', hand: 'lh' },
      { notes: ['D3'], finger: 4, label: 'D3 (Re)', hand: 'lh' },
      { notes: ['C3'], finger: 5, label: 'C3 (Do)', hand: 'lh' }
    ];
    setCoachMessage('🤚 Mano Izquierda (Clave de Fa): El meñique (Dedo 5) inicia en C3 (tecla Z en PC) y sube hasta el pulgar (Dedo 1) en G3.');
  } else {
    state.b1Sequence = [
      { notes: ['C4'], finger: 1, label: 'C4 (Do)', hand: 'rh' },
      { notes: ['D4'], finger: 2, label: 'D4 (Re)', hand: 'rh' },
      { notes: ['E4'], finger: 3, label: 'E4 (Mi)', hand: 'rh' },
      { notes: ['F4'], finger: 4, label: 'F4 (Fa)', hand: 'rh' },
      { notes: ['G4'], finger: 5, label: 'G4 (Sol)', hand: 'rh' },
      { notes: ['F4'], finger: 4, label: 'F4 (Fa)', hand: 'rh' },
      { notes: ['E4'], finger: 3, label: 'E4 (Mi)', hand: 'rh' },
      { notes: ['D4'], finger: 2, label: 'D4 (Re)', hand: 'rh' },
      { notes: ['C4'], finger: 1, label: 'C4 (Do)', hand: 'rh' }
    ];
    if (mode !== 'boss') {
      setCoachMessage('✋ Mano Derecha (Clave de Sol): Pulgar (Dedo 1) en Do Central (C4 · tecla A). Sube hasta Sol4 cuidando que el 4º dedo suene firme.');
    }
  }

  syncSequenceTargets();
}

function syncSequenceTargets() {
  state.targetRightNotes.clear();
  state.targetLeftNotes.clear();

  const currentStep = state.b1Sequence[state.b1Index];
  if (currentStep) {
    currentStep.notes.forEach((nId) => {
      const nObj = NOTE_BY_ID[nId];
      if (nObj && nObj.hand === 'lh') {
        state.targetLeftNotes.set(nId, currentStep.finger);
      } else {
        state.targetRightNotes.set(nId, currentStep.finger);
      }
    });
  }

  // Renderizar píldoras de secuencia en Bloque 1
  const container = document.getElementById('b1-sequence-steps');
  if (container) {
    container.innerHTML = state.b1Sequence
      .map((s, idx) => {
        const cls = idx < state.b1Index ? 'done' : idx === state.b1Index ? 'current' : '';
        return `<span class="seq-note-pill ${cls}">${s.label} [${s.finger}]</span>`;
      })
      .join('');
  }

  updateKeyboardHighlights();
}

// ==================== BLOQUE 2: SMARTCHORDS, INVERSIONES Y PASO DEL PULGAR ====================
function loadBlock2Mode(mode) {
  state.b2Mode = mode;
  document.querySelectorAll('[data-b2-mode]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.b2Mode === mode);
  });

  if (mode === 'thumb') {
    // Paso del pulgar (Thumb Tuck): C4(1)-D4(2)-E4(3) -> F4(1)-G4(2)-A4(3)-B4(4)-C5(5)
    state.b1Index = 0;
    state.b1Sequence = [
      { notes: ['C4'], finger: 1, label: 'C4 (1)', hand: 'rh' },
      { notes: ['D4'], finger: 2, label: 'D4 (2)', hand: 'rh' },
      { notes: ['E4'], finger: 3, label: 'E4 (3)', hand: 'rh' },
      { notes: ['F4'], finger: 1, label: '⚡F4 (Pulgar 1)', hand: 'rh' },
      { notes: ['G4'], finger: 2, label: 'G4 (2)', hand: 'rh' },
      { notes: ['A4'], finger: 3, label: 'A4 (3)', hand: 'rh' },
      { notes: ['B4'], finger: 4, label: 'B4 (4)', hand: 'rh' },
      { notes: ['C5'], finger: 5, label: 'C5 (5)', hand: 'rh' }
    ];
    state.pivotNoteId = 'F4';
    syncSequenceTargets();
    document.getElementById('chord-formula-text').innerHTML =
      '<strong>Paso del Pulgar (Thumb Tuck):</strong> Toca Do(1) - Re(2) - Mi(3) y desliza el pulgar por debajo hacia <strong>Fa4 (1)</strong> sin golpear fuerte.';
    document.getElementById('common-note-badge').textContent = '🟡 Punto Crítico: Transición rasante Mi4 (3) → Fa4 (1)';
    setCoachMessage('👍 Paso del Pulgar: Al llegar a Mi4 (Dedo 3), tu pulgar viaja como un submarino por debajo de la palma hacia Fa4 sin levantar el codo.');
    return;
  }

  if (mode === 'contrary') {
    // Movimiento contrario en espejo desde C4
    state.b1Index = 0;
    state.b1Sequence = [
      { notes: ['C4'], finger: 1, label: 'Centro C4', hand: 'rh' },
      { notes: ['D4', 'B3'], finger: 2, label: 'D4 + B3', hand: 'rh' },
      { notes: ['E4', 'A3'], finger: 3, label: 'E4 + A3', hand: 'rh' },
      { notes: ['F4', 'G3'], finger: 4, label: 'F4 + G3', hand: 'rh' },
      { notes: ['G4', 'F3'], finger: 5, label: 'G4 + F3', hand: 'rh' }
    ];
    state.pivotNoteId = 'C4';
    syncSequenceTargets();
    state.targetLeftNotes.set('B3', 2);
    state.targetLeftNotes.set('A3', 3);
    updateKeyboardHighlights();
    document.getElementById('chord-formula-text').innerHTML =
      '<strong>Escala en Movimiento Contrario:</strong> Ambos pulgares parten de Do4 (C4) y se abren en espejo con los mismos dedos (1-2-3-4-5).';
    document.getElementById('common-note-badge').textContent = '🧠 Disociación Asimétrica Activa';
    setCoachMessage('🪞 Movimiento Contrario: Derecha sube (Do-Re-Mi-Fa-Sol) mientras Izquierda baja (Do-Si-La-Sol-Fa) usando exactamente los mismos dedos.');
    return;
  }

  // Modo Tríadas o SmartChords
  if (mode === 'smart') {
    // Seleccionar automáticamente la inversión más ergonómica
    const smartInvMap = { C: 0, G: 1, Am: 0, F: 2, Dm: 0, Em: 1 };
    state.selectedInversion = smartInvMap[state.selectedChord] ?? 0;
  }
  applyChordSelection();
}

function applyChordSelection(playAudio = false) {
  const chordData = TRIADS_DB[state.selectedChord];
  if (!chordData) return;

  const invObj = chordData.inversions[state.selectedInversion] || chordData.inversions[0];

  document.querySelectorAll('.chord-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.chord === state.selectedChord);
  });
  document.querySelectorAll('.inv-btn').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.inv) === state.selectedInversion);
  });

  state.targetRightNotes.clear();
  state.targetLeftNotes.clear();

  invObj.notes.forEach((nId, i) => {
    state.targetRightNotes.set(nId, invObj.fingers[i]);
  });
  state.targetLeftNotes.set(chordData.bass, 5);
  state.pivotNoteId = invObj.pivot;

  updateKeyboardHighlights();

  const notesText = invObj.notes
    .map((n, i) => `${n} (${NOTE_BY_ID[n]?.solfege} · Dedo ${invObj.fingers[i]})`)
    .join(' + ');

  document.getElementById('chord-formula-text').innerHTML =
    `<strong>${chordData.title} [${invObj.label}]:</strong> ${notesText} · <em>${chordData.feeling}</em>`;
  document.getElementById('common-note-badge').textContent = `🟢 Nota Pivote (${invObj.pivot}): ${invObj.pivotTip}`;

  state.testedChords.add(state.selectedChord);
  if (state.testedChords.size >= 4) {
    unlockBadge('chords');
  }

  if (playAudio) {
    playBassAndPad(chordData.bass, invObj.notes);
    invObj.notes.forEach((nId, idx) => {
      setTimeout(() => playPianoNote(nId, 0.85, 1.1, false), idx * 45);
    });
  }
}

// ==================== BLOQUE 3: REPRODUCTOR DE CANCIÓN, PARTITURA DE LETRAS Y MODO BUCLE ====================
function renderStudioLyricsSheet() {
  const song = SONGS_DB[state.selectedSong];
  if (!song) return;

  const currentStep = song.steps[state.songStepIndex] || song.steps[0];
  const currentMeasure = currentStep ? currentStep.measure : 1;

  const verseBadge = document.getElementById('studio-current-verse');
  if (verseBadge) {
    const vText = song.verses?.[currentMeasure] || song.title;
    const activeLyric = currentStep?.lyric ? ` · Cantando: "${currentStep.lyric}"` : '';
    verseBadge.textContent = `${vText}${activeLyric}`;
  }

  const gridEl = document.getElementById('studio-lyrics-measures');
  if (!gridEl) return;

  const measures = [1, 2, 3, 4];
  gridEl.innerHTML = measures
    .map((m) => {
      const mSteps = song.steps
        .map((s, idx) => ({ ...s, globalIdx: idx }))
        .filter((s) => s.measure === m);
      if (mSteps.length === 0) return '';

      const isCurrentMeasure = currentMeasure === m;
      const verseLine = song.verses?.[m] || `Compás ${m}`;

      const pillsHtml = mSteps
        .map((s) => {
          const isCurrent = s.globalIdx === state.songStepIndex;
          const isDone = s.globalIdx < state.songStepIndex;
          const stateCls = isCurrent ? 'active-step' : isDone ? 'done-step' : '';

          const rhObj = s.rh ? NOTE_BY_ID[s.rh.note] : null;
          const lhObj = s.lh ? NOTE_BY_ID[s.lh.note] : null;
          const noteLabel = rhObj
            ? `${rhObj.solfege}${s.rh.note.replace(/[A-G]#?/, '')}`
            : lhObj
            ? `${lhObj.solfege}`
            : '—';

          return `
            <div class="lyric-step-pill ${stateCls}" data-step-idx="${s.globalIdx}" title="Clic para saltar a este tiempo (${s.label || ''})">
              <span class="lsp-chord">${s.chord || '&nbsp;'}</span>
              <span class="lsp-note">${noteLabel}</span>
              <span class="lsp-word">${s.lyric || '♪'}</span>
            </div>
          `;
        })
        .join('');

      return `
        <div class="lyric-measure-card ${isCurrentMeasure ? 'active-measure' : ''}">
          <div class="lyric-measure-head">
            <span>COMPÁS ${m}</span>
            <span class="lyric-verse-sub">${verseLine}</span>
          </div>
          <div class="lyric-steps-row">${pillsHtml}</div>
        </div>
      `;
    })
    .join('');

  gridEl.querySelectorAll('.lyric-step-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      const idx = Number(pill.dataset.stepIdx);
      if (!Number.isNaN(idx)) {
        state.songStepIndex = idx;
        loadSongTargetStep();
        const st = song.steps[idx];
        if (st?.rh) playPianoNote(st.rh.note, 0.85, 0.65, false);
        if (st?.lh) playPianoNote(st.lh.note, 0.78, 0.85, false);
      }
    });
  });
}

function loadSongTargetStep() {
  const song = SONGS_DB[state.selectedSong];
  if (!song) return;

  const step = song.steps[state.songStepIndex];
  if (!step) return;

  state.targetRightNotes.clear();
  state.targetLeftNotes.clear();
  state.pivotNoteId = null;

  if ((state.handMode === 'right' || state.handMode === 'both') && step.rh) {
    state.targetRightNotes.set(step.rh.note, step.rh.finger);
  }
  if ((state.handMode === 'left' || state.handMode === 'both') && step.lh) {
    state.targetLeftNotes.set(step.lh.note, step.lh.finger);
  }

  updateKeyboardHighlights();
  renderStudioLyricsSheet();
}

function advanceSongStep() {
  const song = SONGS_DB[state.selectedSong];
  if (!song) return;

  const step = song.steps[state.songStepIndex];
  if (!step) return;

  loadSongTargetStep();

  // Sonar notas según aislamiento de manos y pista guía
  if ((state.handMode === 'right' || state.handMode === 'both') && step.rh && state.tracks.guide.active) {
    playPianoNote(step.rh.note, 0.82, 0.55, true);
  }
  if ((state.handMode === 'left' || state.handMode === 'both') && step.lh) {
    playPianoNote(step.lh.note, 0.78, 0.85, true);
    playBassAndPad(step.lh.note, []);
  }

  playDrumHit(step.beat);

  // Calcular siguiente paso respetando el Modo Bucle (Looping)
  let minIdx = 0;
  let maxIdx = song.steps.length - 1;

  if (state.loopMode === 'm12') {
    minIdx = 0;
    maxIdx = song.steps.findIndex((s) => s.measure > 2) - 1;
    if (maxIdx < 0) maxIdx = song.steps.length - 1;
  } else if (state.loopMode === 'm34') {
    minIdx = song.steps.findIndex((s) => s.measure >= 3);
    if (minIdx < 0) minIdx = 0;
    maxIdx = song.steps.length - 1;
  }

  state.songStepIndex++;
  if (state.songStepIndex > maxIdx || state.songStepIndex < minIdx) {
    state.songStepIndex = minIdx;
    state.loopRepCount++;
    document.getElementById('loop-rep-count').textContent = state.loopRepCount;
    unlockBadge('loop');
    addXP(25);
  }
}

// ==================== PULSO GLOBAL, METRÓNOMO Y JAM SESSION ====================
function restartPulseEngine() {
  if (state.metroTimer) {
    clearInterval(state.metroTimer);
    state.metroTimer = null;
  }

  const intervalMs = (60 / state.bpm) * 1000;
  state.metroTimer = setInterval(() => {
    const isDownbeat = state.currentBeat === 1;

    // Actualizar LEDs de conteo en voz alta
    document.querySelectorAll('.beat-led').forEach((led) => {
      const b = Number(led.dataset.beat);
      led.style.display = b <= state.meter ? 'block' : 'none';
      led.classList.toggle('active', b === state.currentBeat);
    });

    const words = ['Uno', 'Dos', 'Tres', 'Cuatro'];
    document.getElementById('voice-count-badge').textContent =
      `Conteo: "${words[state.currentBeat - 1] || 'Uno'}" (${state.currentBeat}/${state.meter})`;

    if (state.metronomeActive) {
      playMetronomeClick(isDownbeat);
    }

    if (state.songPlaying) {
      advanceSongStep();
    }

    if (state.jamRunning) {
      runJamBeat(isDownbeat);
    }

    state.currentBeat++;
    if (state.currentBeat > state.meter) {
      state.currentBeat = 1;
    }
  }, intervalMs);
}

function runJamBeat(isDownbeat) {
  const jamChords = ['C', 'G', 'Am', 'F'];
  if (isDownbeat) {
    const chordKey = jamChords[state.jamBarIndex];
    const chordObj = TRIADS_DB[chordKey];
    const invNotes = chordObj.inversions[0].notes;

    playBassAndPad(chordObj.bass, invNotes);

    // Resaltar barra activa en UI
    document.querySelectorAll('.jam-bar').forEach((bar, idx) => {
      bar.classList.toggle('active', idx === state.jamBarIndex);
    });

    // Marcar notas seguras en el teclado para improvisar
    state.targetRightNotes.clear();
    state.targetLeftNotes.clear();
    invNotes.forEach((n, idx) => state.targetRightNotes.set(n, [1, 3, 5][idx]));
    state.targetLeftNotes.set(chordObj.bass, 5);
    updateKeyboardHighlights();

    state.jamBarIndex = (state.jamBarIndex + 1) % jamChords.length;
  }
  playDrumHit(state.currentBeat);
}

// ==================== VISUALIZADOR DUAL (PENTAGRAMA + PIANO ROLL EN CANVAS) ====================
function startDualCanvasLoop() {
  const canvas = document.getElementById('dual-canvas');
  const ctx = canvas.getContext('2d');

  function renderFrame(now) {
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Fondo dividido: Mitad Superior = Gran Pentagrama | Mitad Inferior = Piano Roll
    const splitY = 148;
    ctx.fillStyle = '#0c101d';
    ctx.fillRect(0, 0, W, splitY);
    ctx.fillStyle = '#080b14';
    ctx.fillRect(0, splitY, W, H - splitY);

    // Línea divisoria brillante
    ctx.strokeStyle = 'rgba(0, 242, 254, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, splitY);
    ctx.lineTo(W, splitY);
    ctx.stroke();

    // 1. DIBUJAR GRAN PENTAGRAMA (CLAVE DE SOL Y CLAVE DE FA)
    const lineGap = 8;
    const trebleTopY = 22; // F5
    const bassTopY = 88;   // A3

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1;

    // 5 líneas Clave de Sol (Mi4, Sol4, Si4, Re5, Fa5)
    for (let i = 0; i < 5; i++) {
      const y = trebleTopY + i * lineGap;
      ctx.beginPath();
      ctx.moveTo(55, y);
      ctx.lineTo(W - 20, y);
      ctx.stroke();
    }

    // 5 líneas Clave de Fa (Sol2, Si2, Re3, Fa3, La3)
    for (let i = 0; i < 5; i++) {
      const y = bassTopY + i * lineGap;
      ctx.beginPath();
      ctx.moveTo(55, y);
      ctx.lineTo(W - 20, y);
      ctx.stroke();
    }

    // Iconos de Claves
    ctx.fillStyle = '#00f2fe';
    ctx.font = 'bold 26px serif';
    ctx.fillText('𝄞', 22, trebleTopY + 28);
    ctx.fillStyle = '#ff4d94';
    ctx.font = 'bold 22px serif';
    ctx.fillText('𝄢', 22, bassTopY + 24);

    // Obtener sílaba y verso activo si estamos en el Bloque 3 (Canciones)
    const activeSong = state.activeBlock === 3 ? SONGS_DB[state.selectedSong] : null;
    const activeStep = activeSong ? activeSong.steps[state.songStepIndex] : null;
    const activeLyric = activeStep?.lyric || '';
    const activeChord = activeStep?.chord || '';
    const activeVerse = activeSong?.verses?.[activeStep?.measure || 1] || '';

    // Mostrar cinta de Letra y Acorde en la parte superior del Gran Pentagrama cuando se practica una canción
    if (activeSong && (activeLyric || activeVerse)) {
      ctx.save();
      ctx.textAlign = 'right';
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.fillStyle = '#fde047';
      const chordTag = activeChord ? `[${activeChord}] ` : '';
      const sylTag = activeLyric ? ` · 🎤 "${activeLyric}"` : '';
      ctx.fillText(`${chordTag}${activeVerse}${sylTag}`, W - 24, 15);
      ctx.restore();
    }

    // Guía Mnemotécnica FACE (Espacios de Clave de Sol)
    if (state.showMnemonic) {
      ctx.font = 'bold 9px Inter, sans-serif';
      ctx.fillStyle = 'rgba(0, 242, 254, 0.65)';
      const faceSpaces = [
        { letter: 'F (Fa4)', y: trebleTopY + 3.5 * lineGap },
        { letter: 'A (La4)', y: trebleTopY + 2.5 * lineGap },
        { letter: 'C (Do5)', y: trebleTopY + 1.5 * lineGap },
        { letter: 'E (Mi5)', y: trebleTopY + 0.5 * lineGap }
      ];
      faceSpaces.forEach((sp, idx) => {
        ctx.fillText(sp.letter, 70 + idx * 52, sp.y + 3);
      });

      ctx.fillStyle = 'rgba(255, 77, 148, 0.65)';
      ctx.fillText('Clave de Fa (Mano Izq: C3–B3)', 70, bassTopY + 4.3 * lineGap);
    }

    // Calcular coordenadas X por cada tecla blanca para alinear Pentagrama y Piano Roll
    const whiteNotes = NOTES_DATA.filter((n) => !n.isBlack);
    const colW = W / whiteNotes.length;

    // 2. DIBUJAR CARRIL DE PIANO ROLL Y NOTAS EN PENTAGRAMA
    whiteNotes.forEach((wNote, idx) => {
      const xCenter = (idx + 0.5) * colW;

      // Guías verticales tenues en el Piano Roll
      ctx.strokeStyle = wNote.isMiddleC ? 'rgba(245, 158, 11, 0.25)' : 'rgba(255, 255, 255, 0.05)';
      ctx.beginPath();
      ctx.moveTo(idx * colW, splitY);
      ctx.lineTo(idx * colW, H);
      ctx.stroke();

      const isTargetRH = state.targetRightNotes.has(wNote.id);
      const isTargetLH = state.targetLeftNotes.has(wNote.id);
      const isPivot = state.pivotNoteId === wNote.id;
      const isPressed = state.pressedNotes.has(wNote.id);

      if (isTargetRH || isTargetLH || isPressed) {
        const finger = state.targetRightNotes.get(wNote.id) || state.targetLeftNotes.get(wNote.id) || '';
        const color = isPivot ? '#10b981' : isTargetLH || wNote.hand === 'lh' ? '#ff4d94' : '#00f2fe';

        // Barra en Piano Roll (Mitad Inferior)
        const barH = isPressed ? H - splitY - 12 : 68;
        const barY = H - barH - 4;

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect(idx * colW + 4, barY, colW - 8, barH, 6);
        ctx.fill();

        // Etiqueta dual dentro del bloque Piano Roll
        ctx.fillStyle = '#06101a';
        ctx.font = 'bold 10px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${wNote.name}`, xCenter, barY + 16);
        ctx.font = '600 9px Inter, sans-serif';
        ctx.fillText(`${wNote.solfege}`, xCenter, barY + 29);
        if (finger) {
          ctx.fillText(`D${finger}`, xCenter, barY + 44);
        }
        if (isTargetRH && activeLyric) {
          ctx.fillStyle = '#0f172a';
          ctx.font = 'bold 9px Inter, sans-serif';
          ctx.fillText(`"${activeLyric}"`, xCenter, barY + 58);
        }

        // Nota iluminada en el Gran Pentagrama (Mitad Superior)
        // C4 (staffPos 0) se ubica en y = trebleTopY + 5 * lineGap (1 línea adicional debajo de Sol)
        let noteY;
        if (wNote.staffPos >= 0) {
          const c4Y = trebleTopY + 5 * lineGap;
          noteY = c4Y - wNote.staffPos * (lineGap / 2);
        } else {
          // Clave de Fa: La3 (staffPos -2) es la línea superior (bassTopY)
          const a3Y = bassTopY;
          noteY = a3Y - (wNote.staffPos + 2) * (lineGap / 2);
        }

        // Línea adicional para Do Central (C4)
        if (wNote.isMiddleC) {
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(xCenter - 12, noteY);
          ctx.lineTo(xCenter + 12, noteY);
          ctx.stroke();
        }

        // Cabeza de nota en el pentagrama
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(xCenter, noteY, 7, 5, -0.2, 0, Math.PI * 2);
        ctx.fill();

        // Etiqueta sobre la nota en pentagrama
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 10px JetBrains Mono, monospace';
        ctx.fillText(`${wNote.name} (${wNote.solfege})`, xCenter, noteY - 9);

        // Sílaba de la letra debajo de la nota en el pentagrama
        if (isTargetRH && activeLyric) {
          ctx.fillStyle = '#fde047';
          ctx.font = 'bold 11px Inter, sans-serif';
          ctx.fillText(`"${activeLyric}"`, xCenter, noteY + 16);
        }
      }
    });

    // 2B. DIBUJAR TECLAS NEGRAS ACTIVAS/OBJETIVO (ej. D#5 y G#4 en "Para Elisa")
    NOTES_DATA.filter((n) => n.isBlack).forEach((bNote) => {
      const isTargetRH = state.targetRightNotes.has(bNote.id);
      const isTargetLH = state.targetLeftNotes.has(bNote.id);
      const isPressed = state.pressedNotes.has(bNote.id);
      if (!isTargetRH && !isTargetLH && !isPressed) return;

      const baseIdx = whiteNotes.findIndex((w) => w.id === bNote.id.replace('#', ''));
      if (baseIdx < 0) return;

      const xCenter = (baseIdx + 0.98) * colW;
      const finger = state.targetRightNotes.get(bNote.id) || state.targetLeftNotes.get(bNote.id) || '';
      const color = isTargetLH || bNote.hand === 'lh' ? '#ff4d94' : '#f59e0b';

      const barH = isPressed ? H - splitY - 12 : 68;
      const barY = H - barH - 4;

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(xCenter - colW * 0.36, barY, colW * 0.72, barH, 6);
      ctx.fill();

      ctx.fillStyle = '#06101a';
      ctx.font = 'bold 9px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(bNote.name, xCenter, barY + 16);
      ctx.fillText(bNote.solfege, xCenter, barY + 29);
      if (finger) ctx.fillText(`D${finger}`, xCenter, barY + 44);

      let noteY;
      if (bNote.staffPos >= 0) {
        const c4Y = trebleTopY + 5 * lineGap;
        noteY = c4Y - bNote.staffPos * (lineGap / 2);
      } else {
        const a3Y = bassTopY;
        noteY = a3Y - (bNote.staffPos + 2) * (lineGap / 2);
      }

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(xCenter, noteY, 7, 5, -0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 11px JetBrains Mono, monospace';
      ctx.fillText(`♯ ${bNote.name} (${bNote.solfege})`, xCenter, noteY - 9);
      if (isTargetRH && activeLyric) {
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 11px Inter, sans-serif';
        ctx.fillText(`"${activeLyric}"`, xCenter, noteY + 16);
      }
    });

    // Ondas de impacto cuando el usuario toca una tecla
    state.visualRipples = state.visualRipples.filter((r) => now - r.createdAt < 450);
    state.visualRipples.forEach((r) => {
      const idx = whiteNotes.findIndex((w) => w.id === r.noteId.replace('#', ''));
      if (idx < 0) return;
      const age = (now - r.createdAt) / 450;
      const xCenter = (idx + 0.5) * colW;
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = 1 - age;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(xCenter, H - 22, 10 + age * 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    });

    ctx.textAlign = 'left';
    requestAnimationFrame(renderFrame);
  }

  requestAnimationFrame(renderFrame);
}

// ==================== DETECCIÓN WEB MIDI (USB PLUG & PLAY 88 TECLAS) & MICRÓFONO ====================
const PITCH_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const SOLFEGE_NAMES = ['Do', 'Do#', 'Re', 'Re#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si'];

function handleMIDIMessage(msg) {
  const [status, data1, data2] = msg.data;
  const cmd = status & 0xf0;

  // Control Change (0xB0): Pedal de Sustain físico (CC 64)
  if (cmd === 0xb0 && data1 === 64) {
    state.sustain = data2 >= 64;
    const sustainChk = document.getElementById('sustain-toggle');
    if (sustainChk) sustainChk.checked = state.sustain;
    return;
  }

  // Note Off (0x80 o Note On con velocidad 0)
  if (cmd === 0x80 || (cmd === 0x90 && data2 === 0)) {
    const noteObj = NOTE_BY_MIDI[data1];
    if (noteObj) handleUserNoteRelease(noteObj.id);
    return;
  }

  // Note On (0x90) con velocidad > 0
  if (cmd === 0x90 && data2 > 0) {
    const midiNote = data1;
    const normVel = Math.max(0.15, Math.min(1.0, data2 / 127));
    const noteObj = NOTE_BY_MIDI[midiNote];

    if (noteObj) {
      handleUserNoteTrigger(noteObj.id, normVel, true);
    } else {
      // Cualquier otra tecla de un piano de 88 teclas (A0 a C8 fuera del rango visual C3–E5)
      const freq = 440 * Math.pow(2, (midiNote - 69) / 12);
      playFreqNote(freq, normVel, 0.9, false);
      const pitchIdx = midiNote % 12;
      const octave = Math.floor(midiNote / 12) - 1;
      const fullName = `${PITCH_NAMES[pitchIdx]}${octave}`;
      const solfege = SOLFEGE_NAMES[pitchIdx];
      const feedbackEl = document.getElementById('accuracy-feedback');
      if (feedbackEl) {
        feedbackEl.textContent = `🎹 USB MIDI (88 Teclas): ${fullName} (${solfege}) · Vel ${Math.round(normVel * 100)}%`;
        feedbackEl.style.color = '#00f2fe';
      }
      addXP(4);
    }
  }
}

async function enableWebMIDI(silent = false) {
  const c4Status = document.getElementById('onboarding-c4-status');
  const labelEl = document.getElementById('active-input-label');

  if (!window.isSecureContext) {
    const origin = window.location.origin;
    const msg = `⚠️ Chrome bloquea USB-MIDI en conexiones HTTP (${origin}). En Chrome de la tablet abre: chrome://flags/#unsafely-treat-insecure-origin-as-secure , escribe ${origin} , ponlo en Enabled y reinicia Chrome.`;
    if (c4Status) c4Status.textContent = msg;
    if (!silent) setCoachMessage(msg);
    return;
  }

  if (!navigator.requestMIDIAccess) {
    const msg = 'ℹ️ Este navegador no soporta Web MIDI. Usa Google Chrome en tu tablet Android.';
    if (c4Status && !silent) c4Status.textContent = msg;
    if (!silent) setCoachMessage(msg);
    return;
  }

  try {
    const midiAccess = await navigator.requestMIDIAccess({ sysex: false });

    const bindInputs = () => {
      const names = [];
      for (const input of midiAccess.inputs.values()) {
        if (input.state === 'connected') {
          names.push(input.name || 'Piano USB');
          input.onmidimessage = handleMIDIMessage;
        }
      }
      if (names.length > 0) {
        const shortName = names[0].length > 18 ? names[0].slice(0, 18) + '…' : names[0];
        if (labelEl) labelEl.textContent = `🔌 USB: ${shortName}`;
        if (c4Status) {
          c4Status.textContent = `✅ Piano USB Detectado: ${names.join(', ')} · ¡Toca Do Central (C4)!`;
          c4Status.classList.add('found');
        }
        setCoachMessage(`🎹 <strong>Piano USB Conectado (${names.join(', ')})</strong>: Detección de 88 teclas, sensibilidad a la fuerza (Velocity) y pedal Sustain (CC 64) activos.`);
      } else {
        if (labelEl) labelEl.textContent = 'USB MIDI (0 disp.)';
        const waitMsg = '🔌 Permiso MIDI activo, pero Android reporta 0 pianos USB. Verifica: 1) Activar "Conexión OTG" en Ajustes de la tablet, 2) En notificaciones USB de Android elegir "MIDI".';
        if (c4Status && !silent) c4Status.textContent = waitMsg;
        if (!silent) setCoachMessage(waitMsg);
      }
    };

    bindInputs();
    // Detección en caliente (Hot-Plug) cuando conectas o enciendes el piano USB
    midiAccess.onstatechange = () => bindInputs();
  } catch (err) {
    const errMsg = `⚠️ Permiso Web MIDI bloqueado (${err.name || 'Error'}). Toca el icono junto a la barra de direcciones en Chrome y permite "Dispositivos MIDI".`;
    if (c4Status && !silent) c4Status.textContent = errMsg;
    if (!silent) setCoachMessage(errMsg);
  }
}

async function enableMicrophonePitch() {
  try {
    ensureAudio();
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const source = audioCtx.createMediaStreamSource(micStream);
    micAnalyser = audioCtx.createAnalyser();
    micAnalyser.fftSize = 2048;
    source.connect(micAnalyser);

    const buf = new Float32Array(micAnalyser.fftSize);
    let lastDetectedNote = null;
    let lastDetectTime = 0;

    function detectPitchLoop() {
      if (state.inputMode !== 'mic') return;
      micAnalyser.getFloatTimeDomainData(buf);
      const freq = autoCorrelate(buf, audioCtx.sampleRate);
      if (freq > 115 && freq < 700) {
        let closest = null;
        let minDiff = Infinity;
        NOTES_DATA.forEach((n) => {
          const d = Math.abs(n.freq - freq);
          if (d < minDiff) {
            minDiff = d;
            closest = n;
          }
        });
        const now = performance.now();
        if (closest && minDiff < 8 && (closest.id !== lastDetectedNote || now - lastDetectTime > 550)) {
          lastDetectedNote = closest.id;
          lastDetectTime = now;
          handleUserNoteTrigger(closest.id);
        }
      }
      micRafId = requestAnimationFrame(detectPitchLoop);
    }

    document.getElementById('active-input-label').textContent = '🎙️ Mic Activo';
    setCoachMessage('🎙️ Escucha por micrófono activa. Toca una nota clara en tu piano acústico o teclado para detectarla.');
    detectPitchLoop();
  } catch (e) {
    setCoachMessage('⚠️ Permiso de micrófono no concedido. Usando Teclado PC / Pantalla.');
  }
}

function autoCorrelate(buf, sampleRate) {
  let rms = 0;
  for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / buf.length);
  if (rms < 0.03) return -1;

  let c = new Array(buf.length).fill(0);
  for (let i = 0; i < buf.length; i++) {
    for (let j = 0; j < buf.length - i; j++) {
      c[i] = c[i] + buf[j] * buf[j + i];
    }
  }
  let d = 0;
  while (c[d] > c[d + 1]) d++;
  let maxval = -1;
  let maxpos = -1;
  for (let i = d; i < buf.length; i++) {
    if (c[i] > maxval) {
      maxval = c[i];
      maxpos = i;
    }
  }
  return sampleRate / maxpos;
}

// ==================== GAMIFICACIÓN, CRONÓMETRO Y ROADMAP ====================
function updateStreak() {
  // Compara la fecha de la última práctica con hoy para mantener/incrementar/reiniciar la racha.
  const todayKey = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  const lastActive = localStorage.getItem('kp_last_active');

  if (lastActive === todayKey) {
    // Ya se practicó hoy: no cambia la racha, solo asegura que esté persistida.
    if (!state.streak) state.streak = 1;
  } else if (lastActive) {
    const msPerDay = 24 * 60 * 60 * 1000;
    const diffDays = Math.round((new Date(todayKey) - new Date(lastActive)) / msPerDay);
    state.streak = diffDays === 1 ? (state.streak || 0) + 1 : 1;
  } else {
    // Primera vez que se abre la app.
    state.streak = 1;
  }

  localStorage.setItem('kp_streak', String(state.streak));
  localStorage.setItem('kp_last_active', todayKey);

  const streakEl = document.getElementById('streak-count');
  if (streakEl) streakEl.textContent = state.streak;
}

function addXP(amount) {
  state.xp += amount;
  localStorage.setItem('kp_xp', String(state.xp));
  document.getElementById('xp-count').textContent = state.xp;

  const rankEl = document.getElementById('user-rank');
  if (state.xp >= 600) rankEl.textContent = 'Band Leader';
  else if (state.xp >= 350) rankEl.textContent = 'Chord Ninja';
  else if (state.xp >= 180) rankEl.textContent = 'Groove Maker';
  else rankEl.textContent = 'Rookie';
}

function unlockBadge(badgeKey) {
  if (!state.unlockedBadges.has(badgeKey)) {
    state.unlockedBadges.add(badgeKey);
    localStorage.setItem('kp_badges', JSON.stringify([...state.unlockedBadges]));
    addXP(50);
  }
  document.querySelectorAll('.badge-item').forEach((el) => {
    el.classList.toggle('unlocked', state.unlockedBadges.has(el.dataset.badge));
  });
  document.getElementById('badges-count').textContent = `${state.unlockedBadges.size} / 6`;
}

function setCoachMessage(html) {
  const el = document.getElementById('coach-message');
  if (el) el.innerHTML = html;
}

function switchRoutineBlock(blockNum) {
  state.activeBlock = Number(blockNum);
  const durations = { 1: 300, 2: 600, 3: 600, 4: 300 };
  state.timerSeconds = durations[state.activeBlock] || 300;
  updateTimerDisplay();

  document.querySelectorAll('.routine-pill').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.block) === state.activeBlock);
  });

  document.querySelectorAll('.block-content').forEach((panel) => {
    panel.classList.toggle('active', Number(panel.dataset.blockPanel) === state.activeBlock);
  });

  // Parar reproducciones automáticas al cambiar de bloque
  state.songPlaying = false;
  state.jamRunning = false;
  document.getElementById('song-play-btn').textContent = '▶ Reproducir Guía Interactiva';
  document.getElementById('jam-toggle-btn').textContent = '🔥 Lanzar Banda en Vivo (C - G - Am - F)';

  if (state.activeBlock === 1) {
    loadBlock1Exercise(state.b1Mode);
  } else if (state.activeBlock === 2) {
    loadBlock2Mode(state.b2Mode);
  } else if (state.activeBlock === 3) {
    state.songStepIndex = 0;
    loadSongTargetStep();
    setCoachMessage('🎵 Bloque 3 (Estudio de Canción): Practica primero con manos separadas y usa el Modo Bucle (Compases 1–2) antes de subir la velocidad.');
  } else if (state.activeBlock === 4) {
    applyChordSelection(false);
    setCoachMessage('🎸 Bloque 4 (Jam Session): Lanza la banda en vivo y toca cualquier tecla blanca al ritmo del bajo. ¡En Do Mayor todas las teclas blancas armonizan!');
  }
}

function updateTimerDisplay() {
  const m = String(Math.floor(state.timerSeconds / 60)).padStart(2, '0');
  const s = String(state.timerSeconds % 60).padStart(2, '0');
  document.getElementById('timer-display').textContent = `${m}:${s}`;
}

function renderRoadmapView() {
  const container = document.getElementById('roadmap-weeks-container');
  if (!container) return;

  let totalMilestones = 0;
  container.innerHTML = ROADMAP_WEEKS.map((w) => {
    const rows = w.milestones
      .map((m) => {
        totalMilestones++;
        const checked = state.completedMilestones.has(m.id) ? 'checked' : '';
        return `
          <div class="milestone-row">
            <div class="milestone-left">
              <input type="checkbox" data-milestone-id="${m.id}" ${checked} />
              <div>
                <div class="milestone-day">${m.days}</div>
                <div class="milestone-desc">${m.desc}</div>
              </div>
            </div>
            <button class="chip-btn" data-launch-block="${m.block}" data-launch-action="${m.action}">
              Ir al Estudio →
            </button>
          </div>
        `;
      })
      .join('');

    return `
      <div class="week-card">
        <h3>${w.title}</h3>
        <div class="milestone-list">${rows}</div>
      </div>
    `;
  }).join('');

  const doneCount = state.completedMilestones.size;
  const pct = Math.round((doneCount / totalMilestones) * 100);
  document.getElementById('roadmap-pct').textContent = `${pct}% (${doneCount} / ${totalMilestones} Hitos)`;
  document.getElementById('roadmap-bar-fill').style.width = `${pct}%`;

  // Eventos de checkboxes y botones de lanzamiento
  container.querySelectorAll('[data-milestone-id]').forEach((chk) => {
    chk.addEventListener('change', () => {
      const id = chk.dataset.milestoneId;
      if (chk.checked) {
        state.completedMilestones.add(id);
        addXP(35);
      } else {
        state.completedMilestones.delete(id);
      }
      localStorage.setItem('kp_milestones', JSON.stringify([...state.completedMilestones]));
      renderRoadmapView();
    });
  });

  container.querySelectorAll('[data-launch-block]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const block = Number(btn.dataset.launchBlock);
      const action = btn.dataset.launchAction;

      // Cambiar a vista Estudio
      document.querySelector('[data-view="studio"]').click();
      switchRoutineBlock(block);

      if (block === 1) loadBlock1Exercise(action);
      if (block === 2) loadBlock2Mode(action);
      if (block === 3 && SONGS_DB[action]) {
        state.selectedSong = action;
        document.getElementById('song-select').value = action;
        state.songStepIndex = 0;
        loadSongTargetStep();
      }
    });
  });
}

// ==================== INICIALIZACIÓN Y EVENTOS ====================
window.addEventListener('DOMContentLoaded', () => {
  renderPianoKeyboard();
  loadBlock1Exercise('right5');
  renderRoadmapView();
  unlockBadge('c4');
  addXP(0);
  updateStreak();
  state.simpleViewActive = localStorage.getItem('kp_simple_view') === '1';
  applyViewMode();

  document.getElementById('view-mode-toggle-btn')?.addEventListener('click', () => {
    state.simpleViewActive = !state.simpleViewActive;
    localStorage.setItem('kp_simple_view', state.simpleViewActive ? '1' : '0');
    applyViewMode();
  });
  restartPulseEngine();
  startDualCanvasLoop();
  enableWebMIDI(true);

  // Teclado físico de la computadora
  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    const k = e.key.toLowerCase();
    const noteObj = NOTE_BY_KEY[k];
    if (noteObj) {
      handleUserNoteTrigger(noteObj.id, 0.88);
    }
  });

  // Onboarding: Selección de Entrada y Vibe
  document.querySelectorAll('#onboard-input-options .option-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#onboard-input-options .option-btn').forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
      state.inputMode = btn.dataset.input;
      if (state.inputMode === 'midi') enableWebMIDI(false);
      if (state.inputMode === 'mic') enableMicrophonePitch();
    });
  });

  document.querySelectorAll('#onboard-vibe-options .option-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#onboard-vibe-options .option-btn').forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
      state.bandStyle = btn.dataset.vibe;
      document.getElementById('band-style-select').value = state.bandStyle;
    });
  });

  document.getElementById('onboarding-c4-btn').addEventListener('click', () => {
    handleUserNoteTrigger('C4', 0.9);
    playBassAndPad('C3', ['C4', 'E4', 'G4']);
  });

  document.getElementById('start-app-btn').addEventListener('click', () => {
    document.getElementById('onboarding-modal').classList.remove('active');
    handleUserNoteTrigger('C4', 0.9);
    if (state.inputMode === 'midi') enableWebMIDI(false);
    else if (state.inputMode === 'mic') enableMicrophonePitch();
    else document.getElementById('active-input-label').textContent = 'Teclado PC';

    // Primera vez: introducción guiada de una canción completa, sin teoría ni jerga.
    if (!localStorage.getItem('kp_onboarding_completed')) {
      startBeginnerMode();
    }
  });

  document.getElementById('beginner-skip-link')?.addEventListener('click', () => {
    closeBeginnerMode();
  });

  document.getElementById('beginner-celebration-enter-btn')?.addEventListener('click', () => {
    closeBeginnerMode();
  });

  document.getElementById('beginner-mode-btn')?.addEventListener('click', () => {
    startBeginnerMode();
  });

  document.getElementById('input-mode-btn').addEventListener('click', () => {
    document.getElementById('onboarding-modal').classList.add('active');
  });

  // Navegación entre vistas (Estudio / Roadmap / Ergonomía)
  document.querySelectorAll('.subtab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.subtab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const target = tab.dataset.view;
      document.querySelectorAll('.view-section').forEach((sec) => {
        sec.classList.toggle('active', sec.id === `view-${target}`);
      });
    });
  });

  // Navegación de los 4 Bloques de Rutina Diaria
  document.querySelectorAll('.routine-pill').forEach((pill) => {
    pill.addEventListener('click', () => switchRoutineBlock(pill.dataset.block));
  });

  // Cronómetro de 30 minutos
  document.getElementById('timer-toggle-btn').addEventListener('click', (e) => {
    state.timerRunning = !state.timerRunning;
    e.currentTarget.textContent = state.timerRunning ? '⏸' : '▶';
    if (state.timerRunning) {
      state.timerInterval = setInterval(() => {
        if (state.timerSeconds > 0) {
          state.timerSeconds--;
          updateTimerDisplay();
        } else {
          clearInterval(state.timerInterval);
          state.timerRunning = false;
          document.getElementById('timer-toggle-btn').textContent = '▶';
          addXP(100);
          const nextBlock = state.activeBlock < 4 ? state.activeBlock + 1 : 1;
          switchRoutineBlock(nextBlock);
        }
      }, 1000);
    } else {
      clearInterval(state.timerInterval);
    }
  });

  document.getElementById('timer-reset-btn').addEventListener('click', () => {
    clearInterval(state.timerInterval);
    state.timerRunning = false;
    document.getElementById('timer-toggle-btn').textContent = '▶';
    switchRoutineBlock(state.activeBlock);
  });

  // Bloque 1: Checkboxes de postura y modos
  const postureChecks = ['chk-elbows', 'chk-shoulders', 'chk-wrists'];
  postureChecks.forEach((id) => {
    document.getElementById(id).addEventListener('change', () => {
      const allDone = postureChecks.every((cid) => document.getElementById(cid).checked);
      if (allDone) {
        unlockBadge('posture');
        setCoachMessage('🧘 ¡Alineación Corporal Perfecta! Codos libres, hombros bajos y muñecas elásticas. ¡A tocar la escala de 5 dedos!');
      }
    });
  });

  document.querySelectorAll('[data-b1-mode]').forEach((btn) => {
    btn.addEventListener('click', () => loadBlock1Exercise(btn.dataset.b1Mode));
  });

  document.getElementById('b1-start-scale-btn').addEventListener('click', () => {
    loadBlock1Exercise('right5');
    handleUserNoteTrigger('C4');
  });

  // Bloque 2: Modos, Tríadas e Inversiones
  document.querySelectorAll('[data-b2-mode]').forEach((btn) => {
    btn.addEventListener('click', () => loadBlock2Mode(btn.dataset.b2Mode));
  });

  document.querySelectorAll('.chord-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedChord = btn.dataset.chord;
      if (state.b2Mode === 'smart') {
        const smartInvMap = { C: 0, G: 1, Am: 0, F: 2, Dm: 0, Em: 1 };
        state.selectedInversion = smartInvMap[state.selectedChord] ?? 0;
      }
      applyChordSelection(true);
    });
  });

  document.querySelectorAll('.inv-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedInversion = Number(btn.dataset.inv);
      applyChordSelection(true);
    });
  });

  document.getElementById('play-selected-chord-btn').addEventListener('click', () => {
    applyChordSelection(true);
  });

  // Bloque 3: Canción, Manos Separadas y Looping
  document.getElementById('song-select').addEventListener('change', (e) => {
    state.selectedSong = e.target.value;
    const song = SONGS_DB[state.selectedSong];
    state.meter = song.meter;
    document.getElementById('meter-select').value = String(song.meter);
    state.songStepIndex = 0;
    state.loopRepCount = 0;
    document.getElementById('loop-rep-count').textContent = '0';
    loadSongTargetStep();
    restartPulseEngine();

    if (state.selectedSong === 'elise') {
      setCoachMessage(
        '🌹 <strong>Para Elisa (Beethoven):</strong> Inicia con los dedos <strong>5 (Mi5)</strong> y <strong>4 (Re#5, tecla negra)</strong> en la mano derecha. Practica primero con <em>✋ Derecha (Sol)</em> y luego suma el bajo de La menor en la izquierda.'
      );
    }
  });

  document.querySelectorAll('[data-hand]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-hand]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.handMode = btn.dataset.hand;
      loadSongTargetStep();
    });
  });

  document.querySelectorAll('[data-loop]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-loop]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.loopMode = btn.dataset.loop;
      const song = SONGS_DB[state.selectedSong];
      const m3Idx = song ? song.steps.findIndex((s) => s.measure >= 3) : 0;
      state.songStepIndex = state.loopMode === 'm34' && m3Idx >= 0 ? m3Idx : 0;
      loadSongTargetStep();
    });
  });

  document.getElementById('song-play-btn').addEventListener('click', (e) => {
    state.songPlaying = !state.songPlaying;
    e.currentTarget.textContent = state.songPlaying ? '⏹ Detener Guía' : '▶ Reproducir Guía Interactiva';
    if (state.songPlaying) {
      state.jamRunning = false;
      unlockBadge('loop');
    }
  });

  // Bloque 4: Jam Session & Grabadora
  document.getElementById('jam-toggle-btn').addEventListener('click', (e) => {
    state.jamRunning = !state.jamRunning;
    e.currentTarget.textContent = state.jamRunning
      ? '⏹ Detener Banda en Vivo'
      : '🔥 Lanzar Banda en Vivo (C - G - Am - F)';
    if (state.jamRunning) {
      state.songPlaying = false;
      state.jamBarIndex = 0;
      unlockBadge('jam');
    }
  });

  document.getElementById('jam-record-btn').addEventListener('click', (e) => {
    state.isRecording = !state.isRecording;
    if (state.isRecording) {
      state.recordedNotes = [];
      state.recordStartTime = performance.now();
      e.currentTarget.textContent = '⏹ Detener Grabación';
      e.currentTarget.classList.add('active');
    } else {
      e.currentTarget.textContent = '⏺ Grabar Mi Impro';
      e.currentTarget.classList.remove('active');
      document.getElementById('jam-replay-btn').disabled = state.recordedNotes.length === 0;
    }
  });

  document.getElementById('jam-replay-btn').addEventListener('click', () => {
    state.recordedNotes.forEach((item) => {
      setTimeout(() => handleUserNoteTrigger(item.noteId), item.timeOffset);
    });
  });

  // Toggles de Visualización Dual y Sustain
  document.getElementById('toggle-mnemonic-btn').addEventListener('click', (e) => {
    state.showMnemonic = !state.showMnemonic;
    e.currentTarget.classList.toggle('active', state.showMnemonic);
    e.currentTarget.textContent = `🎼 Guía FACE / Claves: ${state.showMnemonic ? 'ON' : 'OFF'}`;
  });

  document.getElementById('toggle-labels-btn').addEventListener('click', (e) => {
    state.showKeyLabels = !state.showKeyLabels;
    e.currentTarget.classList.toggle('active', state.showKeyLabels);
    e.currentTarget.textContent = `🏷️ Etiquetas C/Do: ${state.showKeyLabels ? 'ON' : 'OFF'}`;
    document.getElementById('piano-keyboard').classList.toggle('hide-labels', !state.showKeyLabels);
  });

  document.getElementById('sustain-toggle').addEventListener('change', (e) => {
    state.sustain = e.target.checked;
  });

  // Controles de Tempo y Metrónomo
  const bpmSlider = document.getElementById('bpm-slider');
  bpmSlider.addEventListener('input', (e) => {
    state.bpm = Number(e.target.value);
    document.getElementById('bpm-label').textContent = `${state.bpm} BPM`;
    restartPulseEngine();
  });

  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.preset-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.bpm = Number(btn.dataset.bpm);
      bpmSlider.value = String(state.bpm);
      document.getElementById('bpm-label').textContent = `${state.bpm} BPM`;
      restartPulseEngine();
    });
  });

  document.getElementById('metronome-toggle-btn').addEventListener('click', (e) => {
    state.metronomeActive = !state.metronomeActive;
    e.currentTarget.classList.toggle('active', state.metronomeActive);
    e.currentTarget.textContent = state.metronomeActive ? '🔔 Metrónomo: ACTIVO' : '🔔 Activar Metrónomo Sonoro';
  });

  document.getElementById('meter-select').addEventListener('change', (e) => {
    state.meter = Number(e.target.value);
    state.currentBeat = 1;
    restartPulseEngine();
  });

  // Mezclador de Banda Multipista
  document.getElementById('band-style-select').addEventListener('change', (e) => {
    state.bandStyle = e.target.value;
  });

  document.querySelectorAll('.track-mute-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.dataset.track;
      state.tracks[t].active = !state.tracks[t].active;
      btn.classList.toggle('active', state.tracks[t].active);
    });
  });

  document.querySelectorAll('.track-vol').forEach((slider) => {
    slider.addEventListener('input', (e) => {
      const t = slider.dataset.trackVol;
      state.tracks[t].vol = Number(e.target.value) / 100;
    });
  });

  // Inicializar Modo Juego Cascada Synthesia
  initSynthesiaGame();
});

// ==================== MODO JUEGO CASCADA SYNTHESIA (CONTROLADO POR PIANO MIDI) ====================
const CHROMATIC_SYLLABLE = {
  'C#': 'Di',
  'D#': 'Ri',
  'F#': 'Fi',
  'G#': 'Si',
  'A#': 'Li'
};

const synState = {
  songKey: 'worlds',
  running: false,
  waitForMidi: true,
  handMode: 'both', // 'right' (Solo Derecha) | 'left' (Solo Izquierda) | 'both' (Las Dos Manos)
  speed: 1.0,
  songTime: -1.4, // Tiempo actual en segundos (empieza con 1.4s de caída previa)
  lastFrameTime: 0,
  notes: [],
  sparks: [],
  flares: [],
  score: 0,
  combo: 0,
  hits: 0,
  attempts: 0,
  waitingNotes: new Set(),
  lastKaraokeStepIdx: -1
};

function buildSynthesiaNoteList(songKey) {
  const song = SONGS_DB[songKey] || SONGS_DB.worlds;
  const beatDur = songKey === 'elise' ? 0.46 : 60 / (song.defaultBpm || 76);
  const notes = [];

  song.steps.forEach((step, idx) => {
    const tStart = idx * beatDur;

    // Mano Derecha (Verde Lima #8ce93a)
    if (step.rh && NOTE_BY_ID[step.rh.note]) {
      const nObj = NOTE_BY_ID[step.rh.note];
      notes.push({
        id: `rh-${idx}-${nObj.id}`,
        noteId: nObj.id,
        solfege: nObj.solfege,
        finger: step.rh.finger || '',
        lyric: step.lyric || '',
        chord: step.chord || '',
        measure: step.measure || 1,
        stepIdx: idx,
        hand: 'rh',
        tStart,
        duration: beatDur * 0.86,
        hit: false,
        autoPlayed: false,
        chordGroup: null
      });
    }

    // Mano Izquierda (Azul Celeste #74a9f8): soporta tríada completa (lhChord) como en "Worlds Collide" o nota individual
    if (Array.isArray(step.lhChord) && step.lhChord.length > 0) {
      const groupId = `lhgroup-${idx}`;
      step.lhChord.forEach((chordNoteId) => {
        const nObj = NOTE_BY_ID[chordNoteId];
        if (!nObj) return;
        notes.push({
          id: `lh-${idx}-${nObj.id}`,
          noteId: nObj.id,
          solfege: nObj.solfege,
          finger: '',
          lyric: '',
          chord: step.chord || '',
          measure: step.measure || 1,
          stepIdx: idx,
          hand: 'lh',
          tStart,
          duration: beatDur * 3.2,
          hit: false,
          autoPlayed: false,
          chordGroup: groupId
        });
      });
    } else if (step.lh && NOTE_BY_ID[step.lh.note]) {
      const nObj = NOTE_BY_ID[step.lh.note];
      notes.push({
        id: `lh-${idx}-${nObj.id}`,
        noteId: nObj.id,
        solfege: nObj.solfege,
        finger: step.lh.finger || '',
        lyric: '',
        chord: step.chord || '',
        measure: step.measure || 1,
        stepIdx: idx,
        hand: 'lh',
        tStart,
        duration: beatDur * 1.85,
        hit: false,
        autoPlayed: false,
        chordGroup: null
      });
    }
  });

  return notes;
}

function updateSynthesiaKaraokeBar(force = false) {
  const song = SONGS_DB[synState.songKey] || SONGS_DB.worlds;
  if (!song) return;

  const beatDur = synState.songKey === 'elise' ? 0.46 : 60 / (song.defaultBpm || 76);
  const rawIdx = Math.max(0, Math.min(song.steps.length - 1, Math.floor((synState.songTime + 0.15) / beatDur)));

  if (!force && rawIdx === synState.lastKaraokeStepIdx) return;
  synState.lastKaraokeStepIdx = rawIdx;

  const activeStep = song.steps[rawIdx] || song.steps[0];
  const activeMeasure = activeStep ? activeStep.measure : 1;

  // Buscar el último acorde declarado hasta el paso actual
  let activeChord = activeStep?.chord || '';
  if (!activeChord) {
    for (let i = rawIdx; i >= 0; i--) {
      if (song.steps[i]?.chord) {
        activeChord = song.steps[i].chord;
        break;
      }
    }
  }

  const chordEl = document.getElementById('syn-karaoke-chord');
  const verseEl = document.getElementById('syn-karaoke-verse');
  const sylContainer = document.getElementById('syn-karaoke-syllables');

  if (chordEl) {
    chordEl.textContent = activeChord ? `🎸 ${activeChord}` : `Compás ${activeMeasure}`;
  }
  if (verseEl) {
    verseEl.textContent = song.verses?.[activeMeasure] || song.title;
  }
  if (sylContainer) {
    const mSteps = song.steps
      .map((s, idx) => ({ ...s, idx }))
      .filter((s) => s.measure === activeMeasure);

    sylContainer.innerHTML = mSteps
      .map((s) => {
        const cls = s.idx === rawIdx ? 'active-syl' : s.idx < rawIdx ? 'done-syl' : '';
        const rhName = s.rh && NOTE_BY_ID[s.rh.note] ? NOTE_BY_ID[s.rh.note].solfege : '';
        const text = s.lyric || '♪';
        return `<span class="syn-syl-chip ${cls}">${text}${rhName ? ` <small style="opacity:0.75">(${rhName})</small>` : ''}</span>`;
      })
      .join('');
  }
}

function renderSynthesiaKeyboard() {
  const container = document.getElementById('synthesia-keyboard');
  if (!container) return;
  container.innerHTML = '';

  const whiteNotes = NOTES_DATA.filter((n) => !n.isBlack);
  const totalWhite = whiteNotes.length;
  const whiteElMap = {};

  whiteNotes.forEach((wNote) => {
    const kEl = document.createElement('div');
    kEl.className = 'syn-white-key' + (wNote.isMiddleC ? ' middle-c' : '');
    kEl.dataset.synNote = wNote.id;
    const isC = wNote.id.startsWith('C');
    const labelText = wNote.isMiddleC
      ? '★Do4'
      : isC
      ? `Do${wNote.id.slice(1)}`
      : wNote.solfege;
    kEl.innerHTML = `<span>${labelText}</span>`;
    kEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      handleUserNoteTrigger(wNote.id, 0.9, false);
    });
    container.appendChild(kEl);
    whiteElMap[wNote.id] = kEl;
  });

  // Anclar cada tecla negra directamente al borde derecho de su tecla blanca base
  NOTES_DATA.filter((n) => n.isBlack).forEach((bNote) => {
    const baseWhite = bNote.id.replace('#', '');
    const parentWhiteEl = whiteElMap[baseWhite];
    if (!parentWhiteEl) return;

    const bEl = document.createElement('div');
    bEl.className = 'syn-black-key';
    bEl.dataset.synNote = bNote.id;

    const prefix = bNote.id.slice(0, 2);
    const syl = CHROMATIC_SYLLABLE[prefix] || bNote.solfege;
    bEl.innerHTML = totalWhite <= 40 ? `<span>${syl}</span>` : '';

    bEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      handleUserNoteTrigger(bNote.id, 0.9, false);
    });
    parentWhiteEl.appendChild(bEl);
  });
}

function resetSynthesiaSong(autoStart = false) {
  synState.notes = buildSynthesiaNoteList(synState.songKey);
  synState.songTime = -1.2;
  synState.score = 0;
  synState.combo = 0;
  synState.hits = 0;
  synState.attempts = 0;
  synState.waitingNotes.clear();
  synState.lastKaraokeStepIdx = -1;
  synState.running = autoStart;
  synState.lastFrameTime = performance.now();
  updateSynthesiaHUD();
  updateSynthesiaKaraokeBar(true);

  const playBtn = document.getElementById('syn-play-btn');
  if (playBtn) {
    playBtn.textContent = synState.running ? '⏸ Pausar Cascada' : '▶ Jugar (o toca Do4 en tu Piano)';
  }
  const banner = document.getElementById('syn-floating-banner');
  if (banner) {
    banner.style.display = synState.running ? 'none' : 'block';
  }
}

function updateSynthesiaHUD() {
  const sEl = document.getElementById('syn-score');
  const cEl = document.getElementById('syn-combo');
  const aEl = document.getElementById('syn-acc');
  if (sEl) sEl.textContent = synState.score;
  if (cEl) cEl.textContent = `x${synState.combo} 🔥`;
  if (aEl) {
    const pct = synState.attempts > 0 ? Math.round((synState.hits / synState.attempts) * 100) : 100;
    aEl.textContent = `${pct}%`;
  }
}

function spawnImpactFlare(noteId, hand) {
  const color = hand === 'lh' ? '#74a9f8' : '#8ce93a';
  const now = performance.now();
  synState.flares.push({ noteId, color, createdAt: now });

  for (let i = 0; i < 10; i++) {
    synState.sparks.push({
      noteId,
      color: i % 2 === 0 ? '#ffffff' : color,
      vx: (Math.random() - 0.5) * 90,
      vy: -35 - Math.random() * 95,
      createdAt: now
    });
  }
}

function handleSynthesiaNoteHit(noteId) {
  const nObj = NOTE_BY_ID[noteId];
  if (!nObj) return;

  // Iluminar tecla en el teclado inferior de Synthesia
  const kEl = document.querySelector(`[data-syn-note="${noteId}"]`);
  if (kEl) {
    kEl.classList.add(nObj.hand === 'lh' ? 'syn-hit-lh' : 'syn-hit-rh');
  }

  // Si estamos en la vista Synthesia: control directo desde el piano MIDI
  const synView = document.getElementById('view-synthesia');
  const isSynVisible = synView && synView.classList.contains('active');
  if (!isSynVisible) return;

  // Atajo MIDI: si está en pausa y toca C4 (Do Central), inicia la cascada automáticamente
  if (!synState.running) {
    if (noteId === 'C4') {
      synState.running = true;
      synState.lastFrameTime = performance.now();
      document.getElementById('syn-play-btn').textContent = '⏸ Pausar Cascada';
      document.getElementById('syn-floating-banner').style.display = 'none';
      return;
    }
    if (noteId === 'C3') {
      resetSynthesiaSong(true);
      return;
    }
  }

  // Buscar si hay una nota en la ventana de impacto (o esperando en la línea)
  const hitWindow = 0.48;
  const candidate = synState.notes.find(
    (n) =>
      !n.hit &&
      n.noteId === noteId &&
      Math.abs(n.tStart - synState.songTime) <= hitWindow
  );

  if (candidate) {
    // Si pertenece a un acorde de 3 notas de mano izquierda (ej. Do-Mi-Sol en Worlds Collide), completar el grupo
    if (candidate.chordGroup) {
      synState.notes
        .filter((g) => g.chordGroup === candidate.chordGroup)
        .forEach((g) => {
          g.hit = true;
          synState.waitingNotes.delete(g.id);
          spawnImpactFlare(g.noteId, g.hand);
        });
    } else {
      candidate.hit = true;
      synState.waitingNotes.delete(candidate.id);
      spawnImpactFlare(noteId, candidate.hand);
    }

    synState.hits++;
    synState.attempts++;
    synState.combo++;
    synState.score += 100 + synState.combo * 10;
    addXP(12);
    updateSynthesiaHUD();
  } else {
    // Destello suave al tocar libremente
    spawnImpactFlare(noteId, nObj.hand);
  }
}

function handleSynthesiaNoteRelease(noteId) {
  const kEl = document.querySelector(`[data-syn-note="${noteId}"]`);
  if (kEl) {
    kEl.classList.remove('syn-hit-lh', 'syn-hit-rh');
  }
}

function getNoteColumnGeometry(noteId, W, whiteNotes) {
  const totalWhite = whiteNotes.length;
  const colW = W / totalWhite;
  const nObj = NOTE_BY_ID[noteId];
  if (!nObj) return { x: 0, w: colW, xCenter: colW / 2 };

  if (!nObj.isBlack) {
    const wIdx = whiteNotes.findIndex((w) => w.id === noteId);
    const pad = totalWhite > 28 ? 1.5 : 3;
    const x = wIdx * colW + pad;
    const w = colW - pad * 2;
    return { x, w, xCenter: (wIdx + 0.5) * colW };
  } else {
    const baseWhite = noteId.replace('#', '');
    const wIdx = whiteNotes.findIndex((w) => w.id === baseWhite);
    const xCenter = (wIdx + 1) * colW;
    const w = colW * 0.64;
    return { x: xCenter - w / 2, w, xCenter };
  }
}

function initSynthesiaGame() {
  // Sincronizar tamaño de teclado inicial (por defecto 61 teclas C2–C7 o personalizado guardado)
  applyKeyboardRange(savedKbPreset, savedMinMidi, savedMaxMidi);
  renderStudioLyricsSheet();
  resetSynthesiaSong(false);

  // Selectores de Número de Teclas (barra global y barra Synthesia) + Auto-Ajuste MIDI
  document.getElementById('global-kb-size')?.addEventListener('change', (e) => {
    applyKeyboardRange(e.target.value, state.kbMinMidi, state.kbMaxMidi);
  });

  document.getElementById('syn-kb-size')?.addEventListener('change', (e) => {
    applyKeyboardRange(e.target.value, state.kbMinMidi, state.kbMaxMidi);
  });

  document.getElementById('calibrate-midi-kb-btn')?.addEventListener('click', () => {
    startMidiKeyboardCalibration();
  });

  // Controles de la barra superior Synthesia
  document.getElementById('syn-song-select')?.addEventListener('change', (e) => {
    synState.songKey = e.target.value;
    resetSynthesiaSong(false);
  });

  document.getElementById('syn-play-btn')?.addEventListener('click', () => {
    synState.running = !synState.running;
    synState.lastFrameTime = performance.now();
    document.getElementById('syn-play-btn').textContent = synState.running
      ? '⏸ Pausar Cascada'
      : '▶ Jugar (o toca Do4 en tu Piano)';
    document.getElementById('syn-floating-banner').style.display = synState.running ? 'none' : 'block';
  });

  document.getElementById('syn-restart-btn')?.addEventListener('click', () => {
    resetSynthesiaSong(true);
  });

  document.getElementById('syn-wait-btn')?.addEventListener('click', (e) => {
    synState.waitForMidi = !synState.waitForMidi;
    e.currentTarget.classList.toggle('active', synState.waitForMidi);
    e.currentTarget.textContent = `⏳ Esperar Mi Piano MIDI: ${synState.waitForMidi ? 'ON' : 'OFF'}`;
  });

  document.querySelectorAll('[data-syn-hand]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-syn-hand]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      synState.handMode = btn.dataset.synHand;
      synState.waitingNotes.clear();
    });
  });

  document.querySelectorAll('[data-syn-speed]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-syn-speed]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      synState.speed = Number(btn.dataset.synSpeed);
    });
  });

  document.getElementById('syn-fullscreen-btn')?.addEventListener('click', () => {
    const box = document.getElementById('synthesia-fullscreen-box');
    if (!document.fullscreenElement && box?.requestFullscreen) {
      box.requestFullscreen();
    } else if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  });

  // Loop de renderizado a 60 FPS para la autopista vertical estilo Synthesia
  const canvas = document.getElementById('synthesia-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function renderSynthesiaLoop(now) {
    const whiteNotes = NOTES_DATA.filter((n) => !n.isBlack);
    const dt = Math.min(0.05, (now - synState.lastFrameTime) / 1000);
    synState.lastFrameTime = now;

    const W = canvas.width;
    const H = canvas.height;
    const lookaheadSec = 3.2; // Segundos visibles en pantalla hacia arriba
    const pxPerSec = H / lookaheadSec;

    // Verificar si alguna nota requiere al usuario en la línea de impacto
    synState.waitingNotes.clear();
    if (synState.running) {
      synState.notes.forEach((n) => {
        if (n.hit) return;
        const userMustPlay =
          synState.handMode === 'both' ||
          (synState.handMode === 'right' && n.hand === 'rh') ||
          (synState.handMode === 'left' && n.hand === 'lh');

        // Si la otra mano es automática, tocarla al cruzar la línea
        if (!userMustPlay && synState.songTime >= n.tStart && !n.autoPlayed) {
          n.autoPlayed = true;
          n.hit = true;
          playPianoNote(n.noteId, 0.76, n.duration, true);
          spawnImpactFlare(n.noteId, n.hand);
          const kEl = document.querySelector(`[data-syn-note="${n.noteId}"]`);
          if (kEl) {
            const cls = n.hand === 'lh' ? 'syn-hit-lh' : 'syn-hit-rh';
            kEl.classList.add(cls);
            setTimeout(() => kEl.classList.remove(cls), 260);
          }
        }

        if (userMustPlay && synState.waitForMidi && synState.songTime >= n.tStart) {
          synState.waitingNotes.add(n.id);
        } else if (userMustPlay && !synState.waitForMidi && synState.songTime > n.tStart + 0.35) {
          // En modo continuo sin espera, marcar como pasada
          n.hit = true;
          synState.combo = 0;
          synState.attempts++;
          updateSynthesiaHUD();
        }
      });

      if (synState.waitingNotes.size === 0) {
        synState.songTime += dt * synState.speed;
      }

      // Actualizar Teleprompter Karaoke en tiempo real
      updateSynthesiaKaraokeBar(false);

      // Si terminó toda la canción, reiniciar en bucle tras 1.2s
      const lastNote = synState.notes[synState.notes.length - 1];
      if (lastNote && synState.songTime > lastNote.tStart + lastNote.duration + 1.0) {
        synState.notes.forEach((n) => {
          n.hit = false;
          n.autoPlayed = false;
        });
        synState.songTime = -0.8;
        updateSynthesiaKaraokeBar(true);
      }
    }

    // 1. FONDO OSCURO CON CARRILES VERTICALES ESTILO SYNTHESIA
    ctx.fillStyle = '#212329';
    ctx.fillRect(0, 0, W, H);

    const colW = W / whiteNotes.length;
    whiteNotes.forEach((wNote, idx) => {
      const x = idx * colW;
      // Líneas divisorias más marcadas antes de Do (C) y Fa (F) como en Synthesia
      const isOctaveLine = wNote.id.startsWith('C') || wNote.id.startsWith('F');
      ctx.strokeStyle = isOctaveLine ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = isOctaveLine ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    });

    // Líneas horizontales de compás descendiendo
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.lineWidth = 1;
    for (let t = 0; t < 40; t += 1.5) {
      const yLine = H - (t - synState.songTime) * pxPerSec;
      if (yLine >= 0 && yLine <= H) {
        ctx.beginPath();
        ctx.moveTo(0, yLine);
        ctx.lineTo(W, yLine);
        ctx.stroke();
      }
    }

    // 2. DIBUJAR BARRAS DESCENDENTES (AZUL = MANO IZQUIERDA, VERDE LIMA = MANO DERECHA)
    synState.notes.forEach((n) => {
      if (n.hit && synState.songTime > n.tStart + n.duration) return;

      const geom = getNoteColumnGeometry(n.noteId, W, whiteNotes);
      const yBottom = Math.min(H, H - (n.tStart - synState.songTime) * pxPerSec);
      const yTop = H - (n.tStart + n.duration - synState.songTime) * pxPerSec;
      const barH = Math.max(24, yBottom - yTop);

      if (yBottom < -20 || yTop > H + 20) return;

      const isLH = n.hand === 'lh';
      const isUserHand =
        synState.handMode === 'both' ||
        (synState.handMode === 'right' && !isLH) ||
        (synState.handMode === 'left' && isLH);

      const fillMain = isLH ? '#74a9f8' : '#8ce93a';
      const borderCol = isLH ? '#bfdbfe' : '#d9f99d';

      ctx.save();
      ctx.globalAlpha = isUserHand ? 1.0 : 0.42;
      ctx.fillStyle = fillMain;
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.roundRect(geom.x, yTop, geom.w, barH, 8);
      ctx.fill();
      ctx.stroke();

      // Etiqueta de solfeo ("Do", "Re", "Mi", "Sol"...) en la base de cada barra
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(n.solfege, geom.xCenter, yBottom - 7);

      // Sílaba de la letra cantada sobre la barra verde de Mano Derecha
      if (!isLH && n.lyric) {
        ctx.font = '800 11px Inter, sans-serif';
        const textW = Math.max(geom.w + 8, ctx.measureText(n.lyric).width + 10);
        const pillX = geom.xCenter - textW / 2;
        const pillY = barH >= 42 ? yTop + 4 : yTop - 19;

        ctx.fillStyle = 'rgba(10, 15, 29, 0.88)';
        ctx.beginPath();
        ctx.roundRect(pillX, pillY, textW, 16, 5);
        ctx.fill();

        ctx.fillStyle = '#fde047';
        ctx.fillText(n.lyric, geom.xCenter, pillY + 12);
      }

      // Si está esperando en la línea a que el usuario presione su tecla en el piano MIDI, mostrar halo blanco como en Synthesia
      if (synState.waitingNotes.has(n.id)) {
        const pulseRadius = 26 + Math.sin(now * 0.01) * 5;
        const wGrad = ctx.createRadialGradient(geom.xCenter, H - 2, 2, geom.xCenter, H - 2, pulseRadius);
        wGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        wGrad.addColorStop(0.5, fillMain);
        wGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = wGrad;
        ctx.beginPath();
        ctx.arc(geom.xCenter, H - 2, pulseRadius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // 3. DIBUJAR RESPLANDORES BLANCOS Y CHISPAS EN LA LÍNEA DE CONTACTO CON EL TECLADO
    synState.flares = synState.flares.filter((f) => now - f.createdAt < 260);
    synState.flares.forEach((f) => {
      const geom = getNoteColumnGeometry(f.noteId, W, whiteNotes);
      const age = (now - f.createdAt) / 260;
      const radius = 34 * (1 - age * 0.4);

      const grad = ctx.createRadialGradient(geom.xCenter, H - 2, 2, geom.xCenter, H - 2, radius);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
      grad.addColorStop(0.45, f.color);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(geom.xCenter, H - 2, radius, 0, Math.PI * 2);
      ctx.fill();
    });

    synState.sparks = synState.sparks.filter((sp) => now - sp.createdAt < 340);
    synState.sparks.forEach((sp) => {
      const geom = getNoteColumnGeometry(sp.noteId, W, whiteNotes);
      const elapsed = (now - sp.createdAt) / 1000;
      const sx = geom.xCenter + sp.vx * elapsed;
      const sy = H - 4 + sp.vy * elapsed;
      ctx.fillStyle = sp.color;
      ctx.fillRect(sx - 2, sy - 2, 3.5, 3.5);
    });

    requestAnimationFrame(renderSynthesiaLoop);
  }

  requestAnimationFrame(renderSynthesiaLoop);
}


