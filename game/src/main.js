// Gobble Run — Turkey Escape: the game loop and state machine.
//
// Gus the turkey runs from the farmyard, through the barn and the kitchen, to the
// woods. Farmer Jed chases from behind: every stumble and every hit lets him gain,
// every corn and every clean second lets Gus pull away. Three lives, three
// stages, one Thanksgiving to survive.
//
// States: title -> playing -> paused -> caught | escaped -> playing again.
// A ?shot= query freezes one frame for screenshots (see shots.js).
import { CONFIG } from './config.js';
import { makeRandom } from './random.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { World } from './world.js';
import {
  drawObstacle,
  drawCorn,
  turkeyHitsObstacle,
  turkeyGrabsCorn,
} from './hazards.js';
import {
  drawHud,
  drawTitleScreen,
  drawPauseCard,
  drawEndScreen,
  drawStageBanner,
  drawScorePop,
} from './render.js';
import { readShotQuery, applyShotState } from './shots.js';

class GobbleRunGame {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = new Input(canvas);
    this.sounds = new SoundBank();
    this.rng = makeRandom((Date.now() % 2147483647) + 1);
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.world = new World(this.rng);
    this.state = 'title';
    this.result = null;
    this.score = 0;
    this.scoreFloat = 0;
    this.distance = 0;
    this.lives = CONFIG.startLives;
    this.time = 0;
    this.stageBannerTimer = 0;
    this.scorePops = [];
    this.bestScore = Number(window.localStorage?.getItem('gobbleRunBest') || 0);
    this.lastTimestamp = 0;
  }

  startRun() {
    this.rng = makeRandom((Date.now() % 2147483647) + 1);
    this.world = new World(this.rng);
    this.turkey.reset();
    this.farmer.reset();
    this.score = 0;
    this.scoreFloat = 0;
    this.distance = 0;
    this.lives = CONFIG.startLives;
    this.result = null;
    this.scorePops = [];
    this.stageBannerTimer = 1.6;
    this.state = 'playing';
    this.sounds.gobble();
  }

  endRun(result) {
    this.state = result === 'escaped' ? 'escaped' : 'caught';
    this.result = result;
    if (result === 'escaped') {
      this.score += CONFIG.escapeBonus;
      this.sounds.fanfare();
    } else {
      this.sounds.sadTrombone();
    }
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      try {
        window.localStorage?.setItem('gobbleRunBest', String(this.bestScore));
      } catch {
        // Private browsing or storage off: the best score just does not persist.
      }
    }
  }

  addScorePop(x, y, text) {
    this.scorePops.push({ x, y, text, life: 1 });
  }

  takeHit() {
    if (this.turkey.isInvulnerable) return;
    this.lives -= 1;
    this.turkey.invulnerableTimer = CONFIG.invulnerableSeconds;
    this.turkey.stumble();
    this.farmer.gainGround(CONFIG.farmerGainOnHit);
    this.sounds.thud();
    if (this.lives <= 0) this.endRun('caught');
  }

  // One fixed simulation step. `silent` skips sounds (used to fast-forward
  // screenshot states without a hundred gobbles).
  tick(dt, silent = false) {
    if (this.state !== 'playing') return;
    this.time += dt;

    const speedBoost = this.turkey.isStumbling ? -140 : 0;
    this.world.update(dt, speedBoost);
    this.distance = this.world.distance;
    this.turkey.update(dt, this.input);
    this.farmer.update(dt, this.turkey.isStumbling);

    if (this.stageBannerTimer > 0) this.stageBannerTimer -= dt;
    if (this.world.stage !== this.lastStage) {
      this.lastStage = this.world.stage;
      if (!this.world.finished) this.stageBannerTimer = 1.6;
    }

    // Score trickles in with distance. The per-frame slice is a fraction of a
    // point, so it accumulates here and only whole points reach the score.
    this.scoreFloat += ((this.world.speed * dt) / 28) * CONFIG.distanceScorePerMetre;
    const wholePoints = Math.floor(this.scoreFloat);
    if (wholePoints > 0) {
      this.score += wholePoints;
      this.scoreFloat -= wholePoints;
    }

    // Corn: score, and the farmer falls a little behind.
    for (const corn of this.world.corns) {
      if (!corn.taken && turkeyGrabsCorn(this.turkey, corn)) {
        corn.taken = true;
        this.score += CONFIG.cornScore;
        this.farmer.fallBehind(CONFIG.farmerLossPerCorn);
        this.addScorePop(corn.x, corn.y - 20, `+${CONFIG.cornScore}`);
        if (!silent) this.sounds.cornPickup();
      }
    }

    // Hazards: a hit costs a life and lets the farmer gain.
    for (const obstacle of this.world.obstacles) {
      if (!obstacle.passed && obstacle.x + obstacle.width / 2 < this.turkey.x) {
        obstacle.passed = true;
      }
      if (!obstacle.passed && turkeyHitsObstacle(this.turkey, obstacle)) {
        obstacle.passed = true;
        this.takeHit();
      }
    }

    // The farmer gains a little when Gus is slow, loses a little when Gus flies.
    if (!this.turkey.isStumbling) {
      this.farmer.fallBehind(CONFIG.farmerLossPerSecond * dt);
    }

    for (const pop of this.scorePops) {
      pop.y -= 40 * dt;
      pop.life -= dt * 0.9;
    }
    this.scorePops = this.scorePops.filter((pop) => pop.life > 0);

    if (this.farmer.caughtTurkey) {
      this.endRun('caught');
      return;
    }
    if (this.world.finished) {
      this.endRun('escaped');
    }
  }

  handleMenus() {
    const click = this.input.takeClick();
    if (this.input.pressed('m')) this.sounds.toggleMute();

    if (this.state === 'title') {
      if (this.input.pressed('enter', ' ') || click) this.startRun();
      return;
    }
    if (this.state === 'playing') {
      if (this.input.pressed('p')) {
        this.state = 'paused';
        return;
      }
      return;
    }
    if (this.state === 'paused') {
      if (this.input.pressed('p', 'enter', ' ') || click) this.state = 'playing';
      return;
    }
    // caught / escaped
    if (this.input.pressed('r', 'enter', ' ') || click) this.startRun();
  }

  render() {
    const ctx = this.ctx;
    this.world.drawBackground(ctx, this.time);

    for (const corn of this.world.corns) drawCorn(ctx, corn, this.time);
    for (const obstacle of this.world.obstacles) drawObstacle(ctx, obstacle, this.time);

    // The farmer draws behind Gus so the chase reads left to right.
    if (this.state !== 'title') this.farmer.draw(ctx);
    this.turkey.draw(ctx, this.time);

    if (this.state === 'title') {
      drawTitleScreen(ctx, this.time);
    } else {
      drawHud(ctx, {
        score: this.score,
        distance: this.distance,
        lives: this.lives,
        stage: this.world.stage,
        stageProgress: this.world.stageProgress,
        farmerGap: this.farmer.gap,
        muted: this.sounds.muted,
      });
      drawStageBanner(ctx, this.world.stageName, this.stageBannerTimer);
      drawScorePop(ctx, this.scorePops);
      if (this.state === 'paused') drawPauseCard(ctx);
      if (this.state === 'caught' || this.state === 'escaped') {
        drawEndScreen(ctx, this.state);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fdebd0';
        ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
        ctx.fillText(
          `SCORE ${this.score}  ·  DISTANCE ${Math.floor(this.distance)} m  ·  BEST ${this.bestScore}`,
          640,
          380,
        );
      }
    }
  }

  frame(timestamp) {
    const dt = Math.min(0.05, (timestamp - this.lastTimestamp) / 1000 || 0.016);
    this.lastTimestamp = timestamp;
    this.handleMenus();
    this.tick(dt);
    this.render();
    this.input.endFrame();
    requestAnimationFrame((t) => this.frame(t));
  }

  start() {
    const shot = readShotQuery();
    if (shot && applyShotState(this, shot.shot)) {
      // A frozen screenshot frame: render once, no loop, no sound.
      this.render();
      return;
    }
    this.lastStage = this.world.stage;
    requestAnimationFrame((t) => this.frame(t));
  }
}

const canvas = document.getElementById('game');
const game = new GobbleRunGame(canvas);
game.start();
