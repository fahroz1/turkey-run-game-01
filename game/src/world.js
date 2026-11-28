// The world: three stages of the escape — farmyard, barn, kitchen — with a
// scrolling parallax backdrop, the ground, and the stream of obstacles and corn
// the run throws at Gus. Distance is measured in metres; each stage is a leg of
// the run, and finishing the third means Gus reached the woods.
import { CONFIG } from './config.js';
import {
  makeObstacle,
  makeCorn,
  nextHazardKind,
  nextGap,
} from './hazards.js';

export class World {
  constructor(rng) {
    this.rng = rng;
    this.reset();
  }

  reset() {
    this.distance = 0;
    this.speed = CONFIG.baseSpeed;
    this.stage = 0;
    this.obstacles = [];
    this.corns = [];
    this.nextObstacleX = 900;
    this.nextCornX = 700;
    this.scenery = this.buildScenery();
    this.flashTimer = 0;
  }

  buildScenery() {
    const items = [];
    for (let i = 0; i < 26; i++) {
      items.push({
        x: i * 260 + this.rng() * 120,
        kind: ['tree', 'fencePost', 'pumpkin', 'barn', 'haystack'][Math.floor(this.rng() * 5)],
        depth: 0.35 + this.rng() * 0.45,
        size: 0.8 + this.rng() * 0.5,
      });
    }
    return items;
  }

  get stageName() {
    return CONFIG.stageNames[this.stage];
  }

  get stageDistance() {
    return this.distance - this.stage * CONFIG.distancePerStage;
  }

  get stageProgress() {
    return Math.min(1, this.stageDistance / CONFIG.distancePerStage);
  }

  get finished() {
    return this.stage >= CONFIG.stageCount;
  }

  update(dt, speedBoost) {
    const speed = this.speed + speedBoost;
    this.distance += (speed * dt) / 28;
    if (this.flashTimer > 0) this.flashTimer -= dt;

    // Move the stream left and drop what scrolled past.
    for (const obstacle of this.obstacles) obstacle.x -= speed * dt;
    for (const corn of this.corns) corn.x -= speed * dt;
    this.obstacles = this.obstacles.filter((o) => o.x > -160);
    this.corns = this.corns.filter((c) => !c.taken && c.x > -80);

    // Spawn the next obstacle and the next corn.
    this.nextObstacleX -= speed * dt;
    if (this.nextObstacleX <= 0) {
      const kind = nextHazardKind(this.stage, this.rng);
      this.obstacles.push(makeObstacle(kind, CONFIG.viewWidth + 120, this.rng));
      this.nextObstacleX = nextGap(this.rng);
    }
    this.nextCornX -= speed * dt;
    if (this.nextCornX <= 0) {
      const low = this.rng() < 0.5;
      const y = low ? CONFIG.groundY - 46 : CONFIG.groundY - 190;
      for (let i = 0; i < 3; i++) {
        this.corns.push(makeCorn(CONFIG.viewWidth + 140 + i * 46, y));
      }
      this.nextCornX = 420 + this.rng() * 260;
    }

    // Stage changes: faster, new sky, and a flash to mark the leg.
    const nextStage = Math.min(
      CONFIG.stageCount,
      Math.floor(this.distance / CONFIG.distancePerStage),
    );
    if (nextStage !== this.stage) {
      this.stage = nextStage;
      this.speed = CONFIG.baseSpeed + CONFIG.speedPerStage * this.stage;
      this.flashTimer = 0.9;
      this.obstacles.length = 0;
      this.nextObstacleX = 700;
    }
  }

  drawBackground(ctx, time) {
    const sky = CONFIG.stageSkies[Math.min(this.stage, CONFIG.stageCount - 1)];
    const ground = CONFIG.stageGrounds[Math.min(this.stage, CONFIG.stageCount - 1)];
    const grad = ctx.createLinearGradient(0, 0, 0, CONFIG.viewHeight);
    grad.addColorStop(0, sky);
    grad.addColorStop(0.72, '#fdebd0');
    grad.addColorStop(0.72, ground);
    grad.addColorStop(1, '#4a2c0e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CONFIG.viewWidth, CONFIG.viewHeight);

    // Sun and drifting clouds.
    ctx.fillStyle = '#f9e79f';
    ctx.beginPath();
    ctx.arc(1080, 110, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (let i = 0; i < 4; i++) {
      const cx = ((time * 12 + i * 360) % 1500) - 120;
      const cy = 70 + i * 46;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 62, 20, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 34, cy + 6, 44, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Parallax scenery: trees, pumpkins, barns and haystacks at several depths.
    const scroll = this.distance * 28;
    for (const item of this.scenery) {
      const x = (((item.x - scroll * item.depth) % 1400) + 1400) % 1400 - 80;
      const y = CONFIG.groundY + 6;
      this.drawSceneryItem(ctx, item, x, y);
    }

    // Ground line and tufts of grass.
    ctx.fillStyle = '#3e2723';
    ctx.fillRect(0, CONFIG.groundY + 2, CONFIG.viewWidth, 4);
    ctx.strokeStyle = '#2e7d32';
    ctx.lineWidth = 3;
    for (let i = 0; i < 24; i++) {
      const gx = ((i * 173 - scroll) % 1400 + 1400) % 1400;
      ctx.beginPath();
      ctx.moveTo(gx, CONFIG.groundY + 2);
      ctx.lineTo(gx + 5, CONFIG.groundY - 12);
      ctx.moveTo(gx + 9, CONFIG.groundY + 2);
      ctx.lineTo(gx + 13, CONFIG.groundY - 10);
      ctx.stroke();
    }

    if (this.flashTimer > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${this.flashTimer * 0.5})`;
      ctx.fillRect(0, 0, CONFIG.viewWidth, CONFIG.viewHeight);
    }
  }

  drawSceneryItem(ctx, item, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(item.size, item.size);
    ctx.globalAlpha = 0.45 + item.depth * 0.5;
    if (item.kind === 'tree') {
      ctx.fillStyle = '#6e2c00';
      ctx.fillRect(-7, -90, 14, 90);
      ctx.fillStyle = '#b9770e';
      ctx.beginPath();
      ctx.arc(0, -110, 42, 0, Math.PI * 2);
      ctx.arc(-30, -88, 26, 0, Math.PI * 2);
      ctx.arc(30, -88, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c0392b';
      ctx.beginPath();
      ctx.arc(-14, -120, 5, 0, Math.PI * 2);
      ctx.arc(18, -96, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.kind === 'pumpkin') {
      ctx.fillStyle = '#e67e22';
      ctx.beginPath();
      ctx.ellipse(0, -16, 26, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b9770e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(0, 2);
      ctx.stroke();
      ctx.fillStyle = '#229954';
      ctx.fillRect(-3, -40, 6, 10);
    } else if (item.kind === 'barn') {
      ctx.fillStyle = '#922b21';
      ctx.fillRect(-70, -110, 140, 110);
      ctx.fillStyle = '#7b241c';
      ctx.beginPath();
      ctx.moveTo(-80, -110);
      ctx.lineTo(0, -160);
      ctx.lineTo(80, -110);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f9e79f';
      ctx.fillRect(-16, -52, 32, 52);
      ctx.strokeStyle = '#f9e79f';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-16, -52);
      ctx.lineTo(16, 0);
      ctx.moveTo(16, -52);
      ctx.lineTo(-16, 0);
      ctx.stroke();
    } else if (item.kind === 'haystack') {
      ctx.fillStyle = '#d4ac0d';
      ctx.beginPath();
      ctx.arc(0, -6, 44, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(-44, -6, 88, 6);
    } else {
      ctx.fillStyle = '#6e2c00';
      ctx.fillRect(-4, -46, 8, 46);
      ctx.fillRect(-26, -46, 56, 7);
    }
    ctx.restore();
  }
}
