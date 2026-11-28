// Farmer Jed: the chaser. He does not move on his own — the gap between him and
// Gus is the real chase meter. He gains ground on every mistake, falls behind on
// every clean stretch and every corn grabbed, and searches the barn with a lamp
// when the gap grows wide. When the gap closes, dinner is served.
import { CONFIG } from './config.js';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = CONFIG.farmerStartGap;
    this.searching = false;
    this.searchTimer = 0;
    this.shoutTimer = 0;
    this.runCycle = 0;
  }

  get x() {
    return CONFIG.turkeyX - this.gap;
  }

  get caughtTurkey() {
    return this.gap <= CONFIG.farmerCatchGap;
  }

  get isClose() {
    return this.gap < 130;
  }

  gainGround(amount) {
    this.gap = Math.max(CONFIG.farmerCatchGap, this.gap - amount);
  }

  fallBehind(amount) {
    this.gap = Math.min(CONFIG.farmerMaxGap, this.gap + amount);
  }

  update(dt, turkeyStumbling) {
    this.runCycle += dt * 11;
    if (this.shoutTimer > 0) this.shoutTimer -= dt;

    if (turkeyStumbling) {
      this.gainGround(CONFIG.farmerGainOnStumble * dt * 2.2);
    }
    // A slow, steady creep: standing still is not an option.
    this.gap = Math.max(CONFIG.farmerCatchGap, this.gap - 4 * dt);

    // When Gus pulls far ahead the farmer stops to search, lamp in hand.
    if (this.gap > 330 && !this.searching) {
      this.searching = true;
      this.searchTimer = 1.4;
    }
    if (this.searching) {
      this.searchTimer -= dt;
      if (this.searchTimer <= 0) {
        this.searching = false;
        this.gainGround(90);
        this.shoutTimer = 1.1;
      }
    }
  }

  shout() {
    this.shoutTimer = 1.2;
  }

  draw(ctx) {
    const x = this.x;
    if (x < -140) return; // Off the left edge: only his shout is heard.
    const groundY = CONFIG.groundY;
    const legSwing = this.searching ? 0 : Math.sin(this.runCycle) * 12;

    ctx.save();
    ctx.translate(x, groundY);

    // Legs, mid-stride.
    ctx.strokeStyle = '#2c3e50';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -52);
    ctx.lineTo(-4 + legSwing, 0);
    ctx.moveTo(8, -52);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();

    // Overalls and shirt.
    ctx.fillStyle = '#2e86c1';
    ctx.fillRect(-16, -96, 36, 48);
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(-18, -112, 40, 20);
    // Arms: one pumping, one waving a carving knife.
    ctx.strokeStyle = '#e74c3c';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-14, -106);
    ctx.lineTo(-26, -84 + Math.sin(this.runCycle) * 6);
    ctx.moveTo(18, -106);
    ctx.lineTo(34, -126);
    ctx.stroke();
    // The carving knife in his hand.
    ctx.save();
    ctx.translate(36, -132);
    ctx.rotate(0.5);
    ctx.fillStyle = '#7f8c8d';
    ctx.fillRect(0, -4, 26, 7);
    ctx.fillStyle = '#6e2c00';
    ctx.fillRect(-10, -4, 10, 7);
    ctx.restore();

    // Head and straw hat.
    ctx.fillStyle = '#f5cba7';
    ctx.beginPath();
    ctx.arc(2, -128, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f1c40f';
    ctx.beginPath();
    ctx.ellipse(2, -140, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-10, -158, 24, 16);
    // Angry moustache and eyes.
    ctx.fillStyle = '#6e2c00';
    ctx.fillRect(-8, -124, 20, 4);
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(-3, -132, 2.2, 0, Math.PI * 2);
    ctx.arc(8, -132, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Lamp while searching the barn.
    if (this.searching) {
      ctx.fillStyle = 'rgba(255, 214, 90, 0.28)';
      ctx.beginPath();
      ctx.moveTo(20, -120);
      ctx.lineTo(150, -170);
      ctx.lineTo(150, -70);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f7dc6f';
      ctx.beginPath();
      ctx.arc(22, -118, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Shout bubble when he spots Gus again.
    if (this.shoutTimer > 0) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#7b241c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(18, -196, 118, 34, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7b241c';
      ctx.font = 'bold 17px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('THERE YA ARE!', 77, -173);
    }

    ctx.restore();
  }
}
