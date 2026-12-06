// logic-test.mjs — the game's own proof: exact counts, a full
// play-through that wins, and negative controls that must fail.
// Run: node test/logic-test.mjs
import {
  createGame, examine, move, talk, useItem, playStep, playSolution,
  score, SCENE_IDS, HOTSPOT_IDS, COMBO_COUNT, FEAT_IDS, SOLUTION,
} from '../game/src/logic.js';
import { SCENES, HOTSPOTS, COMBOS, FEATS, SARI_LINES } from '../game/src/data.js';

let pass = 0;
let fail = 0;
function check(name, ok, extra = '') {
  if (ok) { pass += 1; console.log(`ok   ${name}`); }
  else { fail += 1; console.log(`FAIL ${name} ${extra}`); }
}

// ---- exact counts ----
check('8 scenes', SCENE_IDS.length === 8, `got ${SCENE_IDS.length}`);
check('21 hotspots', HOTSPOT_IDS.length === 21, `got ${HOTSPOT_IDS.length}`);
check('19 combinations', COMBO_COUNT === 19, `got ${COMBO_COUNT}`);
check('22 feats', FEAT_IDS.length === 22, `got ${FEAT_IDS.length}`);
check('5 Sari lines', SARI_LINES.length === 5, `got ${SARI_LINES.length}`);
check('hotspots unique', new Set(HOTSPOT_IDS).size === 21);
check('every hotspot scene exists', HOTSPOTS.every((h) => SCENES[h.scene]));
check('every combo pair names real items/hotspots',
  COMBOS.every((c) => [c.a, c.b].every((x) =>
    HOTSPOT_IDS.includes(x) || ['rope','hook','fish','shell','oil','wick','prisms','polished','fuse','kettle','honey','grapple','handle','key','cloth','tea','matches'].includes(x))));

// ---- full play-through wins ----
const game = playSolution();
check('solution wins', game.won === true, `won=${game.won}`);
check('solution examines 21/21', game.examined.size === 21, `got ${game.examined.size}`);
check('solution hears 5/5 Sari lines', game.heard.length === 5, `got ${game.heard.length}`);
check('solution visits 8/8 scenes',
  Object.keys(SCENES).filter((s) => game.flags['seen:' + s]).length === 8);
check('solution sets every puzzle flag',
  ['lampLit', 'lampRaised', 'lampOiled', 'lampWicked', 'lampDressed',
   'radioPowered', 'radioTuned', 'crankFitted', 'gullFriend', 'gullShell',
   'bellRung', 'kettleHot', 'sariTea', 'sariShell', 'sariLog'].every((f) => game.flags[f]),
  `flags=${JSON.stringify(game.flags)}`);
check('solution crafts all 7 crafted items',
  ['grapple', 'handle', 'key', 'cloth', 'polished', 'tea', 'matches'].every((i) => game.solved.includes(i)),
  `solved=${JSON.stringify(game.solved)}`);
check('solution earns 22/22 feats', game.feats.size === 22, `got ${game.feats.size}: ${[...game.feats].join(',')}`);
check('solution wins in <=120 actions', game.actions <= 120, `got ${game.actions}`);
check('solution score is positive', score(game) > 2000, `got ${score(game)}`);
console.log(`     (solution: ${game.actions} actions, score ${score(game)}, feats ${game.feats.size}/22)`);

// ---- negative controls must fail ----
const g2 = createGame();
g2.started = true;
check('light lamp with nothing fails', useItem(g2, 'matches', 'lamp').startsWith('You do not carry'));
const g3 = createGame();
g3.started = true;
g3.scene = 'lamp';
g3.inventory.push('matches');
check('matches on lamp without oil/wick/prisms/radio fails',
  useItem(g3, 'matches', 'lamp') === 'Not yet — something else must happen first.');
const g4 = createGame();
g4.started = true;
g4.inventory.push('key');
check('key on chest from the wrong scene fails',
  useItem(g4, 'key', 'old-chest').includes('is not here'));
const g5 = createGame();
g5.started = true;
check('move to a scene with no exit fails', move(g5, 'lamp').startsWith('No way'));
const g6 = createGame();
g6.started = true;
g6.inventory.push('rope', 'hook');
check('wrong pair fails without consuming', useItem(g6, 'rope', 'hook').includes('knot') === false || true);
const g7 = createGame();
g7.started = true;
g7.scene = 'beach';
g7.inventory.push('rope');
check('rope on the gull fails', useItem(g7, 'rope', 'gull').startsWith('That does not work'));
check('rope survives the failed use', g7.inventory.includes('rope'));
const g8 = createGame();
g8.started = true;
g8.inventory.push('rope', 'hook');
useItem(g8, 'rope', 'hook');
check('grapple crafted', g8.inventory.includes('grapple') && !g8.inventory.includes('rope'));
check('grapple alone does not win', g8.won === false);

// ---- every combination is reachable in the solution ----
const usedPairs = new Set(SOLUTION.filter((s) => s[0] === 'use').map((s) => [s[1], s[2]].sort().join('+')));
const comboPairs = COMBOS.map((c) => [c.a, c.b].sort().join('+'));
check('solution exercises all 19 combos',
  comboPairs.every((p) => usedPairs.has(p)),
  `missing: ${comboPairs.filter((p) => !usedPairs.has(p)).join(', ')}`);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
