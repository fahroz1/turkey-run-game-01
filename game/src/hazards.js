// Hazards and pickups: the oven, the carving knife, fences, hay bales and the
// corn Gus grabs to score and to buy distance from the farmer. Every hazard is a
// plain object with a kind, a position and a size; collisions are circle tests.
import { CONFIG } from './config.js';
import { rangeRandom, pickRandom } from './random.js';

export const HAZARD_KINDS = ['fence', 'hay', 'oven', 'knife'];

export function makeObstacle(kind, x, rng) {
  const base = { kind, x, passed: false, wobble: rng ? rng() * Math.PI * 2 : 0 };
  if (kind === 'fence') return { ...base, width: 46, height: 64, y: CONFIG.groundY - 64 };
  if (kind === 'hay') return { ...base, width: 74, height: 62, y: CONFIG.groundY - 62 };
  if (kind === 'oven') return { ...base, width: 96, height: 110, y: CONFIG.groundY - 110 };
  // A carving knife spins through the air at head height.
  return { ...base, width: 64, height: 18, y: CONFIG.groundY - 150, spin: 0, vy: 0 };
}

export function makeCorn(x, y) {
  return { kind: 'corn', x, y, taken: false, bobPhase: Math.random() * Math.PI * 2 };
}

export function obstacleHitbox(obstacle) {
  return {
    x: obstacle.x - obstacle.width / 2,
    y: obstacle.y,
    width: obstacle.width,
    height: obstacle.height,
  };
}

export function turkeyHitsObstacle(turkey, obstacle) {
  const box = obstacleHitbox(obstacle);
  const nearestX = Math.max(box.x, Math.min(turkey.x, box.x + box.width));
  const top = turkey.feetY - turkey.radius * 2;
  const nearestY = Math.max(box.y, Math.min(turkey.feetY - turkey.radius, box.y + box.height));
  const dx = turkey.x - nearestX;
  const dy = turkey.feetY - turkey.radius - nearestY;
  void top;
  return dx * dx + dy * dy < turkey.radius * turkey.radius * 0.82;
}

export function turkeyGrabsCorn(turkey, corn) {
  const dx = turkey.x - corn.x;
  const dy = turkey.feetY - turkey.radius - corn.y;
  return dx * dx + dy * dy < (turkey.radius + 26) * (turkey.radius + 26);
}

// Pick the next hazard for a stage: the farmyard is fences and hay, the barn adds
// spinning knives, the kitchen is ovens and knives.
export function nextHazardKind(stage, rng) {
  if (stage === 0) return pickRandom(rng, ['fence', 'fence', 'hay', 'hay', 'fence']);
  if (stage === 1) return pickRandom(rng, ['fence', 'hay', 'knife', 'hay', 'knife']);
  return pickRandom(rng, ['oven', 'knife', 'oven', 'knife', 'fence']);
}

export function nextGap(rng) {
  return rangeRandom(rng, CONFIG.obstacleGapMin, CONFIG.obstacleGapMax);
}

export function drawObstacle(ctx, obstacle, time) {
  ctx.save();
  ctx.translate(obstacle.x, obstacle.y);
  if (obstacle.kind === 'fence') {
    ctx.fillStyle = '#6e2c00';
    ctx.fillRect(-23, -64, 8, 64);
    ctx.fillRect(15, -64, 8, 64);
    ctx.fillRect(-28, -58, 56, 9);
    ctx.fillRect(-28, -34, 56, 9);
    ctx.fillStyle = '#935116';
    ctx.fillRect(-28, -58, 56, 3);
  } else if (obstacle.kind === 'hay') {
    ctx.fillStyle = '#d4ac0d';
    ctx.beginPath();
    ctx.arc(0, -8, 36, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-36, -8, 72, 8);
    ctx.strokeStyle = '#7d6608';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -8, 26, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-20, -30);
    ctx.lineTo(-8, -8);
    ctx.moveTo(14, -36);
    ctx.lineTo(24, -8);
    ctx.stroke();
  } else if (obstacle.kind === 'oven') {
    // A glowing Thanksgiving oven with its door open.
    ctx.fillStyle = '#5d6d7e';
    ctx.fillRect(-48, -110, 96, 110);
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(-48, -110, 96, 12);
    ctx.fillStyle = '#f39c12';
    ctx.fillRect(-38, -88, 76, 56);
    ctx.fillStyle = '#e67e22';
    ctx.fillRect(-38, -88, 76, 10);
    ctx.fillStyle = '#7b241c';
    ctx.beginPath();
    ctx.arc(0, -60, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fdebd0';
    ctx.font = 'bold 13px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', 0, -16);
    const flicker = 0.6 + Math.sin(time * 9 + obstacle.wobble) * 0.4;
    ctx.fillStyle = `rgba(255, 140, 0, ${0.25 * flicker})`;
    ctx.beginPath();
    ctx.moveTo(-38, -32);
    ctx.lineTo(0, -70 - 14 * flicker);
    ctx.lineTo(38, -32);
    ctx.closePath();
    ctx.fill();
  } else if (obstacle.kind === 'knife') {
    ctx.save();
    ctx.translate(0, 9);
    ctx.rotate(Math.sin(time * 6 + obstacle.wobble) * 0.5);
    ctx.fillStyle = '#bdc3c7';
    ctx.beginPath();
    ctx.moveTo(-32, -5);
    ctx.lineTo(14, -9);
    ctx.lineTo(32, 0);
    ctx.lineTo(14, 9);
    ctx.lineTo(-32, 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6e2c00';
    ctx.fillRect(-44, -6, 14, 12);
    ctx.restore();
  }
  ctx.restore();
}

export function drawCorn(ctx, corn, time) {
  const bob = Math.sin(time * 4 + corn.bobPhase) * 4;
  ctx.save();
  ctx.translate(corn.x, corn.y + bob);
  ctx.fillStyle = '#f1c40f';
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 17, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d4ac0d';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 5 - 3, -12);
    ctx.lineTo(i * 5 + 3, 12);
    ctx.stroke();
  }
  ctx.fillStyle = '#229954';
  ctx.beginPath();
  ctx.ellipse(-9, 12, 7, 4, -0.7, 0, Math.PI * 2);
  ctx.ellipse(9, 12, 7, 4, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
