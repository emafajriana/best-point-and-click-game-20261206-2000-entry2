// logic.js — the whole game as pure state: no DOM, no canvas, no
// sound. The browser wires clicks into these functions, and the Node
// logic test drives them directly, so a play-through that wins here
// is a play-through that wins in the browser too.

import { SCENES, HOTSPOTS, ITEMS, COMBOS, SARI_LINES, FEATS } from './data.js';

export const SCENE_IDS = Object.keys(SCENES);
export const HOTSPOT_IDS = HOTSPOTS.map((h) => h.id);
export const COMBO_COUNT = COMBOS.length;
export const FEAT_IDS = FEATS.map((f) => f.id);

export function createGame() {
  return {
    scene: 'jetty',
    started: false,
    won: false,
    actions: 0,
    inventory: [],
    examined: new Set(),
    taken: new Set(),
    flags: {},
    heard: [],
    solved: [],
    feats: new Set(),
    dialogue: 'Click anywhere to begin. The storm is coming, and the lamp is dark.',
    lastFeat: null,
  };
}

// A combination's `need` that is not a plain flag: lampReady means the
// lamp is oiled, wicked, dressed, raised and the boat has been called.
export function flagOn(game, flag) {
  if (flag === 'lampReady') {
    return !!(
      game.flags.lampOiled &&
      game.flags.lampWicked &&
      game.flags.lampDressed &&
      game.flags.lampRaised &&
      game.flags.radioTuned
    );
  }
  return !!game.flags[flag];
}

function earnFeat(game, id) {
  if (!game.feats.has(id)) {
    game.feats.add(id);
    game.lastFeat = FEATS.find((f) => f.id === id).name;
  }
}

function checkFeats(game) {
  if (game.actions > 0 && game.scene !== 'jetty') earnFeat(game, 'first-steps');
  if (new Set(Object.keys(SCENES).filter((s) => game.flags['seen:' + s])).size === 8) {
    earnFeat(game, 'storm-watcher');
  }
  if (game.examined.size === 21) earnFeat(game, 'thorough-keeper');
  if (game.heard.length === 5) earnFeat(game, 'talker');
  if (game.flags.bellRung) earnFeat(game, 'bell-ringer');
  if (game.flags.gullFriend) earnFeat(game, 'gull-friend');
  if (game.solved.includes('grapple')) earnFeat(game, 'grapple-smith');
  if (game.solved.includes('handle')) earnFeat(game, 'well-diver');
  if (game.flags.crankFitted) earnFeat(game, 'crank-turner');
  if (game.solved.includes('cloth')) earnFeat(game, 'chest-opener');
  if (game.solved.includes('polished')) earnFeat(game, 'prism-polisher');
  if (game.flags.lampOiled) earnFeat(game, 'oil-hand');
  if (game.flags.lampWicked) earnFeat(game, 'wick-setter');
  if (game.flags.lampDressed) earnFeat(game, 'lamp-dresser');
  if (game.flags.radioPowered) earnFeat(game, 'radio-operator');
  if (game.flags.radioTuned) earnFeat(game, 'frequency-finder');
  if (game.solved.includes('tea')) earnFeat(game, 'tea-maker');
  if (game.flags.sariTea) earnFeat(game, 'match-keeper');
  if (game.flags.sariShell) earnFeat(game, 'shell-giver');
  if (game.flags.sariLog) earnFeat(game, 'log-reader');
  if (game.flags.lampLit) earnFeat(game, 'light-bringer');
  if (game.won && game.actions <= 120) earnFeat(game, 'speed-keeper');
}

function countAction(game) {
  game.actions += 1;
  game.flags['seen:' + game.scene] = true;
}

export function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id);
}

export function score(game) {
  const featPoints = game.feats.size * 100;
  const examinePoints = game.examined.size * 25;
  const speedBonus = game.won ? Math.max(0, 120 - game.actions) * 10 : 0;
  return featPoints + examinePoints + speedBonus + (game.won ? 1000 : 0);
}

export function examine(game, hotspotId) {
  const spot = hotspotById(hotspotId);
  if (!spot || spot.scene !== game.scene) return 'Nothing like that here.';
  countAction(game);
  const first = !game.examined.has(hotspotId);
  game.examined.add(hotspotId);
  if (hotspotId === 'logbook') game.flags.readLogbook = true;
  let line = spot.text;
  // Tuning the radio: examining it once it has power calls the boat.
  if (hotspotId === 'radio' && game.flags.radioPowered && !game.flags.radioTuned) {
    game.flags.radioTuned = true;
    line = 'You tune the set to 2182 kHz. Static — then a voice, faint through the storm: the supply boat, listening. "Pulau Karang, we hear you. Light your lamp and we will come."';
  }
  // A hotspot can hide a second item once its first is taken.
  if (spot.take && !game.taken.has(spot.take)) {
    game.taken.add(spot.take);
    game.inventory.push(spot.take);
    line += ` [You take the ${ITEMS[spot.take].name}.]`;
  } else if (spot.take2 && game.taken.has(spot.take) && !game.taken.has(spot.take2)) {
    game.taken.add(spot.take2);
    game.inventory.push(spot.take2);
    line += ` [You take the ${ITEMS[spot.take2].name}.]`;
  } else if (spot.take && game.taken.has(spot.take)) {
    line += first ? '' : ' (Nothing more to take here.)';
  }
  game.dialogue = line;
  checkFeats(game);
  return line;
}

export function move(game, targetScene) {
  const exits = SCENES[game.scene].exits;
  if (!exits[targetScene]) return `No way to ${SCENES[targetScene].name} from here.`;
  countAction(game);
  game.scene = targetScene;
  game.flags['seen:' + targetScene] = true;
  game.dialogue = `You walk to ${SCENES[targetScene].name}. ${SCENES[targetScene].tag}`;
  checkFeats(game);
  return game.dialogue;
}

// Sari remembers: the next unheard line whose condition holds. Talking
// when nothing new is available repeats her last line, gently.
export function talk(game) {
  if (game.scene !== 'cottage') return 'Sari is in the cottage.';
  countAction(game);
  const next = SARI_LINES.find((l) => !game.heard.includes(l.id) && (l.need === null || flagOn(game, l.need)));
  if (next) {
    game.heard.push(next.id);
    game.dialogue = next.text;
  } else if (game.heard.length > 0) {
    game.dialogue = 'Sari: "The lamp, love. Midnight. Go on — I’ll keep the kettle warm."';
  } else {
    game.dialogue = SARI_LINES[0].text;
    game.heard.push(SARI_LINES[0].id);
  }
  checkFeats(game);
  return game.dialogue;
}

// Use inventory item `item` on target `target`, where the target is
// another inventory item or a hotspot id, and the item itself may be
// a hotspot the keeper has already examined (the logbook, the crank).
// A pair that matches no combination fails cleanly — nothing is
// consumed, nothing breaks. A hotspot target must be in this scene.
export function useItem(game, item, target) {
  const itemIsHotspot = !!hotspotById(item);
  const itemHeld = game.inventory.includes(item);
  const itemKnown = itemIsHotspot && game.examined.has(item);
  if (!itemHeld && !itemKnown) return `You do not carry ${ITEMS[item]?.name ?? item}.`;
  const targetSpot = hotspotById(target);
  const targetIsItem = game.inventory.includes(target);
  if (targetSpot && targetSpot.scene !== game.scene) {
    return `The ${targetSpot.label} is not here — it is in ${SCENES[targetSpot.scene].name}.`;
  }
  if (!targetSpot && !targetIsItem) return `Nothing to use ${ITEMS[item]?.name ?? item} on.`;
  countAction(game);
  const pairMatches = COMBOS.filter(
    (c) => (c.a === item && c.b === target) || (c.a === target && c.b === item),
  );
  // A combination whose result is already set cannot fire again — but
  // the same pair may hold a second combination (fit the crank, then
  // wind it), so only give up when nothing of the pair can still fire.
  const combo = pairMatches.find((c) => (!c.set || !game.flags[c.set]) && (!c.need || flagOn(game, c.need)));
  if (!combo) {
    const done = pairMatches.find((c) => c.set && game.flags[c.set]);
    game.dialogue = done
      ? 'Already done.'
      : pairMatches.length > 0
        ? 'Not yet — something else must happen first.'
        : `That does not work. The ${ITEMS[item]?.name ?? item} and the ${targetSpot ? targetSpot.label : ITEMS[target].name} have nothing to say to each other.`;
    checkFeats(game);
    return game.dialogue;
  }
  // Consume the ingredients, unless the combination keeps them.
  if (!combo.keep) {
    for (const ing of [combo.a, combo.b]) {
      if (game.inventory.includes(ing) && ing !== combo.give) {
        game.inventory.splice(game.inventory.indexOf(ing), 1);
      }
    }
  }
  if (combo.give) {
    game.inventory.push(combo.give);
    game.solved.push(combo.give);
  }
  if (combo.set) game.flags[combo.set] = true;
  game.dialogue = combo.text;
  if (combo.set === 'lampLit') {
    game.won = true;
    game.dialogue += ` [THE LIGHT IS BACK — Pulau Karang shines again. Score: ${score(game)}.]`;
  }
  checkFeats(game);
  return game.dialogue;
}

// The full solution, as the test plays it: every step the keeper must
// take, in order, from the jetty to the lit lamp.
export const SOLUTION = [
  ['examine', 'tide-chart'],
  ['examine', 'mooring-rope'],
  ['examine', 'ferry-bell'],
  ['use', 'rope', 'ferry-bell'],
  ['move', 'beach'],
  ['examine', 'wreck-timber'],
  ['examine', 'tide-pool'],
  ['examine', 'tide-pool'],
  ['examine', 'gull'],
  ['use', 'fish', 'gull'],
  ['use', 'shell', 'gull'],
  ['move', 'base'],
  ['examine', 'logbook'],
  ['examine', 'brass-crank'],
  ['examine', 'supply-crate'],
  ['examine', 'supply-crate'],
  ['use', 'rope', 'hook'],
  ['move', 'lamp'],
  ['examine', 'lamp'],
  ['examine', 'prism-rack'],
  ['examine', 'fuse-box'],
  ['move', 'base'],
  ['move', 'cottage'],
  ['examine', 'stove'],
  ['examine', 'radio'],
  ['examine', 'sari'],
  ['use', 'fuse', 'radio'],
  ['examine', 'radio'],
  ['talk'],
  ['move', 'boathouse'],
  ['examine', 'rowboat'],
  ['move', 'cottage'],
  ['move', 'garden'],
  ['examine', 'well'],
  ['examine', 'garden-bed'],
  ['examine', 'beehive'],
  ['use', 'grapple', 'well'],
  ['move', 'cellar'],
  ['use', 'key', 'old-chest'],
  ['examine', 'old-chest'],
  ['examine', 'wine-barrel'],
  ['move', 'garden'],
  ['move', 'cottage'],
  ['use', 'kettle', 'stove'],
  ['use', 'kettle', 'honey'],
  ['use', 'tea', 'sari'],
  ['use', 'shell', 'sari'],
  ['use', 'logbook', 'sari'],
  ['talk'],
  ['talk'],
  ['talk'],
  ['talk'],
  ['move', 'base'],
  ['use', 'handle', 'brass-crank'],
  ['use', 'handle', 'brass-crank'],
  ['move', 'lamp'],
  ['use', 'cloth', 'prisms'],
  ['use', 'oil', 'lamp'],
  ['use', 'wick', 'lamp'],
  ['use', 'polished', 'lamp'],
  ['use', 'matches', 'lamp'],
];

export function playStep(game, step) {
  const [kind, a, b] = step;
  if (kind === 'examine') return examine(game, a);
  if (kind === 'move') return move(game, a);
  if (kind === 'talk') return talk(game);
  if (kind === 'use') return useItem(game, a, b);
  throw new Error(`unknown step ${kind}`);
}

export function playSolution() {
  const game = createGame();
  game.started = true;
  for (const step of SOLUTION) playStep(game, step);
  return game;
}
