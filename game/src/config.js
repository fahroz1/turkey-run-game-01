// Gobble Run tuning: every number that shapes how the escape feels lives here,
// so the game can be rebalanced without touching the logic files.
export const CONFIG = {
  viewWidth: 1280,
  viewHeight: 720,
  groundY: 600,

  // The turkey.
  turkeyX: 300,
  turkeyRadius: 34,
  gravity: 2400,
  jumpVelocity: -880,
  flapVelocity: -620,
  maxFallSpeed: 1100,
  runBobSpeed: 11,

  // The chase: the farmer gains when the turkey stumbles, loses when it sprints.
  farmerStartGap: 260,
  farmerCatchGap: 46,
  farmerGainOnHit: 70,
  farmerGainOnStumble: 26,
  farmerLossPerCorn: 6,
  farmerLossPerSecond: 9,
  farmerMaxGap: 420,

  // The run.
  baseSpeed: 300,
  speedPerStage: 55,
  distancePerStage: 1400,
  stageCount: 3,
  stageNames: ['THE FARMYARD', 'THE BARN', 'THE KITCHEN'],
  stageSkies: ['#f7c873', '#e8a34c', '#d97b2e'],
  stageGrounds: ['#8a5a2b', '#7a4a22', '#5e3a1c'],

  // Hazards and pickups.
  obstacleGapMin: 300,
  obstacleGapMax: 560,
  cornGapMin: 170,
  cornGapMax: 420,
  knifeSpeed: 520,

  // Lives and scoring.
  startLives: 3,
  cornScore: 25,
  distanceScorePerMetre: 1,
  escapeBonus: 500,
  invulnerableSeconds: 1.6,
};

// Deterministic seeds for the screenshot states (?shot=title|play|chase|end).
export const SHOT_SEEDS = {
  title: 11,
  play: 23,
  chase: 47,
  end: 91,
};
