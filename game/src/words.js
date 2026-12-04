// FLIPWORDS word list: semordnilaps — pairs of real words where each
// is the other spelled backwards. Every pair is stored once as
// [word, twin]; the picker deals puzzles in both directions, so the
// player sometimes flips LIVE into EVIL and sometimes EVIL into LIVE.
// Every pair is checked by tests/words.test.mjs: twin === reverse(word).
export const PAIRS = [
  // 3 letters
  ['bat', 'tab'],
  ['rat', 'tar'],
  ['dog', 'god'],
  ['war', 'raw'],
  ['was', 'saw'],
  ['won', 'now'],
  ['net', 'ten'],
  ['not', 'ton'],
  ['nip', 'pin'],
  ['pit', 'tip'],
  ['pat', 'tap'],
  ['gas', 'sag'],
  // 4 letters
  ['star', 'rats'],
  ['stop', 'pots'],
  ['spot', 'tops'],
  ['live', 'evil'],
  ['flow', 'wolf'],
  ['doom', 'mood'],
  ['loop', 'pool'],
  ['tool', 'loot'],
  ['plug', 'gulp'],
  ['edit', 'tide'],
  ['time', 'emit'],
  ['ward', 'draw'],
  ['trap', 'part'],
  ['snug', 'guns'],
  ['spat', 'taps'],
  ['span', 'naps'],
  ['snap', 'pans'],
  ['paws', 'swap'],
  ['stew', 'wets'],
  ['knit', 'tink'],
  ['dial', 'laid'],
  // 5 letters
  ['sleep', 'peels'],
  ['speed', 'deeps'],
  ['smug', 'gums'],
  ['stink', 'knits'],
  ['sleek', 'keels'],
  ['regal', 'lager'],
  ['lever', 'revel'],
  ['devil', 'lived'],
  ['debut', 'tubed'],
  ['denim', 'mined'],
  ['remit', 'timer'],
  ['leper', 'repel'],
  // 6 letters
  ['drawer', 'reward'],
  ['diaper', 'repaid'],
  // 7 letters
  ['nametag', 'gateman'],
  // 8 letters
  ['desserts', 'stressed'],
];

export function reverseWord(word) {
  return word.split('').reverse().join('');
}

// All directed puzzles: each pair dealt in both directions.
export function allPuzzles() {
  const out = [];
  for (const [a, b] of PAIRS) {
    out.push({ word: a.toUpperCase(), answer: b.toUpperCase() });
    out.push({ word: b.toUpperCase(), answer: a.toUpperCase() });
  }
  return out;
}

// Deal a 10-round game from a seeded RNG: rounds 1-3 easy (3-4 letters),
// rounds 4-7 medium (4-5 letters), rounds 8-10 hard (5+ letters).
// No word repeats inside one game.
export function dealGame(rng, rounds = 10) {
  const puzzles = allPuzzles();
  const byLen = (min, max) =>
    puzzles.filter((p) => p.word.length >= min && p.word.length <= max);
  const pools = [
    byLen(3, 4),
    byLen(3, 4),
    byLen(3, 4),
    byLen(4, 5),
    byLen(4, 5),
    byLen(4, 5),
    byLen(4, 5),
    byLen(5, 8),
    byLen(5, 8),
    byLen(5, 8),
  ];
  const used = new Set();
  const dealt = [];
  for (let i = 0; i < rounds; i++) {
    const pool = pools[i] || pools[pools.length - 1];
    const fresh = pool.filter((p) => !used.has(p.word));
    const pick = fresh[Math.floor(rng() * fresh.length)] || pool[0];
    used.add(pick.word);
    dealt.push(pick);
  }
  return dealt;
}
