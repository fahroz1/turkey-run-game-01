// Gus the turkey: the player. Drawn entirely with canvas shapes — a round brown
// body, a fanned tail, a red wattle and a worried beak — plus running, jumping,
// flapping and stumbling behaviour.
import { CONFIG } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = CONFIG.turkeyX;
    this.y = CONFIG.groundY;
    this.vy = 0;
    this.onGround = true;
    this.ducking = false;
    this.runTime = 0;
    this.stumbleTimer = 0;
    this.invulnerableTimer = 0;
    this.flapsLeft = 2;
  }

  get radius() {
    return this.ducking ? CONFIG.turkeyRadius * 0.72 : CONFIG.turkeyRadius;
  }

  get feetY() {
    return this.y;
  }

  update(dt, input) {
    this.runTime += dt;
    if (this.stumbleTimer > 0) this.stumbleTimer -= dt;
    if (this.invulnerableTimer > 0) this.invulnerableTimer -= dt;

    this.ducking = this.onGround && input.held('arrowdown', 's');
    const movingUp = input.held('arrowup', 'w');
    const movingDown = input.held('arrowdown', 's');

    if (this.onGround && input.pressed(' ', 'arrowup', 'w')) {
      this.vy = CONFIG.jumpVelocity;
      this.onGround = false;
      this.flapsLeft = 1;
    } else if (!this.onGround && input.pressed(' ') && this.flapsLeft > 0) {
      this.vy = CONFIG.flapVelocity;
      this.flapsLeft -= 1;
    }

    // A short hop while held up, a quick drop while held down in the air.
    if (!this.onGround) {
      if (movingUp && this.vy > -260) this.vy -= 500 * dt;
      if (movingDown) this.vy += 900 * dt;
    }

    this.vy = Math.min(this.vy + CONFIG.gravity * dt, CONFIG.maxFallSpeed);
    this.y += this.vy * dt;
    if (this.y >= CONFIG.groundY) {
      this.y = CONFIG.groundY;
      this.vy = 0;
      this.onGround = true;
      this.flapsLeft = 2;
    }
  }

  stumble() {
    this.stumbleTimer = 0.55;
  }

  get isStumbling() {
    return this.stumbleTimer > 0;
  }

  get isInvulnerable() {
    return this.invulnerableTimer > 0;
  }

  draw(ctx, time) {
    const bob = this.onGround ? Math.sin(this.runTime * CONFIG.runBobSpeed) * 3 : 0;
    const tilt = this.isStumbling ? 0.35 : Math.max(-0.18, Math.min(0.22, this.vy / 3200));
    const blink = this.isInvulnerable && Math.floor(time * 12) % 2 === 0;

    ctx.save();
    ctx.translate(this.x, this.y + bob);
    ctx.rotate(tilt);
    if (blink) ctx.globalAlpha = 0.35;

    const squash = this.ducking ? 0.72 : 1;
    ctx.scale(1.15, squash);

    // Fanned tail feathers.
    const tailColors = ['#c0392b', '#e67e22', '#f1c40f', '#8e44ad', '#c0392b'];
    for (let i = 0; i < 5; i++) {
      const angle = -0.9 + i * 0.45;
      ctx.save();
      ctx.rotate(angle);
      ctx.fillStyle = tailColors[i];
      ctx.beginPath();
      ctx.ellipse(-30, -26, 10, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f9e79f';
      ctx.beginPath();
      ctx.ellipse(-30, -44, 5, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Body.
    ctx.fillStyle = '#7d3c14';
    ctx.beginPath();
    ctx.ellipse(0, -26, 30, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    const wingFlap = this.onGround ? Math.sin(this.runTime * CONFIG.runBobSpeed) * 4 : -14;
    ctx.fillStyle = '#5d2c0d';
    ctx.beginPath();
    ctx.ellipse(-4, -26 + wingFlap, 18, 13, -0.4, 0, Math.PI * 2);
    ctx.fill();
    // Neck and head.
    ctx.fillStyle = '#8a4b1d';
    ctx.fillRect(14, -66, 12, 34);
    ctx.fillStyle = '#a8642a';
    ctx.beginPath();
    ctx.arc(22, -70, 14, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = '#f39c12';
    ctx.beginPath();
    ctx.moveTo(34, -72);
    ctx.lineTo(48, -67);
    ctx.lineTo(34, -63);
    ctx.closePath();
    ctx.fill();
    // Wattle.
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.ellipse(30, -58, 5, 9, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Eye.
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(26, -74, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(28, -74, 2.5, 0, Math.PI * 2);
    ctx.fill();
    // Legs.
    ctx.strokeStyle = '#f39c12';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const legSwing = this.onGround ? Math.sin(this.runTime * CONFIG.runBobSpeed) * 10 : 6;
    ctx.beginPath();
    ctx.moveTo(-6, 4);
    ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(8, 4);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();

    ctx.restore();
  }
}
