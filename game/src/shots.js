// Deterministic screenshot states: ?shot=title|play|chase|end&seed=N renders one
// fixed moment of the game so screenshots are real renders of the game's own
// code and reproducible. The live game never reads these.
import { CONFIG, SHOT_SEEDS } from './config.js';
import { makeRandom } from './random.js';

export function readShotQuery() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return null;
  const seed = Number(params.get('seed')) || SHOT_SEEDS[shot] || 1;
  return { shot, rng: makeRandom(seed) };
}

// Drive the game into the named frozen moment. Returns true when a shot state
// was applied (the caller then renders one frame and stops the loop).
export function applyShotState(game, shot) {
  if (shot === 'title') {
    game.state = 'title';
    game.time = 2.4;
    return true;
  }
  if (shot === 'play') {
    game.startRun();
    game.state = 'playing';
    // Fast-forward a lively mid-run: corn ahead, a fence coming, Gus mid-jump.
    for (let i = 0; i < 300; i++) game.tick(1 / 60, true);
    game.turkey.y = 470;
    game.turkey.vy = -260;
    game.turkey.onGround = false;
    return true;
  }
  if (shot === 'chase') {
    game.startRun();
    game.state = 'playing';
    for (let i = 0; i < 260; i++) game.tick(1 / 60, true);
    // Farmer breathing down Gus's neck, oven ahead, knife in the air.
    game.farmer.gap = 92;
    game.farmer.shout();
    game.world.obstacles.push({
      kind: 'oven',
      x: 980,
      y: 490,
      width: 96,
      height: 110,
      passed: false,
      wobble: 0.7,
    });
    game.world.obstacles.push({
      kind: 'knife',
      x: 760,
      y: 450,
      width: 64,
      height: 18,
      passed: false,
      wobble: 1.9,
      spin: 0,
      vy: 0,
    });
    return true;
  }
  if (shot === 'end') {
    game.startRun();
    game.state = 'playing';
    for (let i = 0; i < 200; i++) game.tick(1 / 60, true);
    game.score = 2450;
    // A full three-stage escape: the world and the HUD must agree on it.
    game.world.distance = CONFIG.distancePerStage * CONFIG.stageCount;
    game.world.stage = CONFIG.stageCount - 1;
    game.distance = game.world.distance;
    game.endRun('escaped');
    return true;
  }
  return false;
}
