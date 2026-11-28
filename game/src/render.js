// All 2D screen drawing that is not a character or a hazard: the HUD (score,
// distance, lives, stage progress and the farmer gap meter), the title screen,
// the pause card and the two end screens — caught, and escaped.
import { CONFIG } from './config.js';

export function drawHud(ctx, state) {
  const { score, distance, lives, stage, stageProgress, farmerGap, muted } = state;

  // Top bar.
  ctx.fillStyle = 'rgba(43, 26, 18, 0.78)';
  ctx.beginPath();
  ctx.roundRect(16, 12, 1248, 64, 12);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fdebd0';
  ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`SCORE ${score}`, 36, 54);
  ctx.fillStyle = '#f9e79f';
  ctx.font = 'bold 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`DISTANCE ${Math.floor(distance)} m`, 330, 52);

  // Lives as hearts.
  for (let i = 0; i < 3; i++) {
    const x = 640 + i * 40;
    const y = 44;
    ctx.fillStyle = i < lives ? '#e74c3c' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.bezierCurveTo(x - 13, y - 4, x - 6, y - 14, x, y - 6);
    ctx.bezierCurveTo(x + 6, y - 14, x + 13, y - 4, x, y + 8);
    ctx.fill();
  }

  // Stage progress.
  ctx.fillStyle = '#fdebd0';
  ctx.font = 'bold 18px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(CONFIG.stageNames[Math.min(stage, CONFIG.stageCount - 1)], 1244, 38);
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fillRect(1020, 48, 224, 10);
  ctx.fillStyle = '#f39c12';
  ctx.fillRect(1020, 48, 224 * stageProgress, 10);
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1;
  ctx.strokeRect(1020, 48, 224, 10);

  // Farmer gap meter: how close Jed is behind Gus.
  const gapRatio = 1 - farmerGap / CONFIG.farmerMaxGap;
  ctx.textAlign = 'left';
  ctx.fillStyle = gapRatio > 0.75 ? '#ff6b5e' : '#fdebd0';
  ctx.font = 'bold 18px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('FARMER', 36, 108);
  ctx.fillStyle = 'rgba(43, 26, 18, 0.6)';
  ctx.fillRect(130, 94, 260, 16);
  ctx.fillStyle = gapRatio > 0.75 ? '#e74c3c' : '#f39c12';
  ctx.fillRect(130, 94, 260 * gapRatio, 16);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.strokeRect(130, 94, 260, 16);
  if (gapRatio > 0.75) {
    ctx.fillStyle = '#ff6b5e';
    ctx.font = 'bold 18px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText("HE'S RIGHT BEHIND YOU!", 404, 108);
  }

  if (muted) {
    ctx.fillStyle = '#fdebd0';
    ctx.font = 'bold 16px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('MUTED (M)', 1244, 108);
  }
}

export function drawTitleScreen(ctx, time) {
  ctx.fillStyle = 'rgba(43, 26, 18, 0.55)';
  ctx.fillRect(0, 0, CONFIG.viewWidth, CONFIG.viewHeight);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f39c12';
  ctx.font = 'bold 92px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('GOBBLE RUN', 640, 170);
  ctx.fillStyle = '#fdebd0';
  ctx.font = 'bold 44px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('A TURKEY ESCAPE', 640, 228);

  ctx.fillStyle = '#fdebd0';
  ctx.font = '20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Thanksgiving is coming. Farmer Jed has the carving knife out.', 640, 292);
  ctx.fillText('Gus the turkey is NOT going to be dinner. Run, jump, flap —', 640, 322);
  ctx.fillText('dodge the oven, grab the corn, and reach the woods!', 640, 352);

  // Controls card.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.beginPath();
  ctx.roundRect(400, 392, 480, 128, 14);
  ctx.fill();
  ctx.fillStyle = '#fdebd0';
  ctx.font = 'bold 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('HOW TO PLAY', 640, 424);
  ctx.font = '18px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('SPACE / ↑ / W — jump (twice to flap)', 640, 454);
  ctx.fillText('↓ / S — duck under the knives', 640, 480);
  ctx.fillText('Grab corn to slow the farmer down', 640, 506);

  const pulse = 0.7 + Math.sin(time * 4) * 0.3;
  ctx.fillStyle = `rgba(249, 231, 159, ${pulse})`;
  ctx.font = 'bold 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('PRESS ENTER OR CLICK TO RUN!', 640, 580);
  ctx.fillStyle = '#fdebd0';
  ctx.font = '16px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('3 stages: the farmyard, the barn, the kitchen — then freedom.', 640, 622);
  ctx.fillText('P pauses · M mutes · R restarts', 640, 650);
}

export function drawPauseCard(ctx) {
  ctx.fillStyle = 'rgba(43, 26, 18, 0.6)';
  ctx.fillRect(0, 0, CONFIG.viewWidth, CONFIG.viewHeight);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fdebd0';
  ctx.font = 'bold 64px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('PAUSED', 640, 340);
  ctx.font = '22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Gus is catching his breath. Press P to keep running.', 640, 392);
}

export function drawEndScreen(ctx, result) {
  const escaped = result === 'escaped';
  ctx.fillStyle = escaped ? 'rgba(34, 90, 40, 0.72)' : 'rgba(90, 20, 10, 0.72)';
  ctx.fillRect(0, 0, CONFIG.viewWidth, CONFIG.viewHeight);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fdebd0';
  ctx.font = 'bold 78px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', 640, 210);
  ctx.font = 'bold 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(
    escaped
      ? 'Gus made it to the woods. Thanksgiving is cancelled!'
      : 'Farmer Jed got his turkey. Better luck next run!',
    640,
    268,
  );
  ctx.font = '24px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Press R or click to run again', 640, 330);
}

export function drawStageBanner(ctx, stageName, timer) {
  if (timer <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, timer * 1.4);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7b241c';
  ctx.font = 'bold 54px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(stageName, 640, 240);
  ctx.fillStyle = '#fdebd0';
  ctx.font = 'bold 22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Run faster — the farmer is not giving up!', 640, 282);
  ctx.restore();
}

export function drawScorePop(ctx, pops) {
  ctx.textAlign = 'center';
  for (const pop of pops) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, pop.life);
    ctx.fillStyle = '#f9e79f';
    ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(pop.text, pop.x, pop.y);
    ctx.restore();
  }
}
