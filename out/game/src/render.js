// render.js — paints Pulau Karang on one canvas: a sky, a sea, a
// ground, and each scene's own painted set, then the keeper, the
// hotspots, the exits, the inventory strip and the dialogue box.
// Everything is drawn in code; the game loads no image at all.

import { SCENES, HOTSPOTS, ITEMS } from './data.js';

export const W = 1280;
export const H = 720;
export const SCENE_TOP = 36;
export const SCENE_BOTTOM = 600;
export const STRIP_TOP = 600;

function sky(ctx, colors) {
  const g = ctx.createLinearGradient(0, SCENE_TOP, 0, SCENE_BOTTOM);
  g.addColorStop(0, colors[0]);
  g.addColorStop(0.55, colors[1]);
  g.addColorStop(1, colors[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, SCENE_TOP, W, SCENE_BOTTOM - SCENE_TOP);
}

function seaBand(ctx, color, y0, y1) {
  ctx.fillStyle = color;
  ctx.fillRect(0, y0, W, y1 - y0);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  for (let i = 0; i < 5; i++) {
    const y = y0 + 14 + i * 16;
    ctx.fillRect(40 + ((i * 173) % 900), y, 180 - i * 22, 3);
  }
}

function groundBand(ctx, color, y0) {
  ctx.fillStyle = color;
  ctx.fillRect(0, y0, W, SCENE_BOTTOM - y0);
}

function sun(ctx, x, y, r, lit) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, r * 2.2);
  g.addColorStop(0, lit ? 'rgba(255,244,180,0.95)' : 'rgba(240,200,120,0.8)');
  g.addColorStop(1, 'rgba(240,200,120,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = lit ? '#fff3b0' : '#f0c078';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function person(ctx, x, y, scale, cloak, hat, skin) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // cloak
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.quadraticCurveTo(-20, -52, -8, -58);
  ctx.lineTo(8, -58);
  ctx.quadraticCurveTo(20, -52, 16, 0);
  ctx.closePath();
  ctx.fill();
  // head + hat
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(0, -66, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = hat;
  ctx.beginPath();
  ctx.ellipse(0, -72, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-9, -86, 18, 15);
  // arm holding a lantern
  ctx.strokeStyle = cloak;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(10, -46);
  ctx.lineTo(26, -30);
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(28, -24, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function gullBird(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#2b2b2b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.quadraticCurveTo(-10, -14, 0, 0);
  ctx.quadraticCurveTo(10, -14, 26, 0);
  ctx.stroke();
  ctx.restore();
}

// ---- one painter per scene: sky, sea, ground, then the set ----
function paintJetty(ctx, game) {
  const s = SCENES.jetty;
  sky(ctx, s.sky);
  sun(ctx, 1080, 150, 34, false);
  seaBand(ctx, s.sea, 300, 470);
  gullBird(ctx, 300, 140, 1);
  gullBird(ctx, 420, 110, 0.7);
  // wooden jetty planks in perspective
  ctx.fillStyle = '#7a5a35';
  ctx.beginPath();
  ctx.moveTo(0, 600);
  ctx.lineTo(0, 470);
  ctx.lineTo(1280, 470);
  ctx.lineTo(1280, 600);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const y = 478 + i * 14;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  // posts + coiled rope
  ctx.fillStyle = '#5d4226';
  for (const x of [120, 640, 1160]) ctx.fillRect(x - 8, 430, 16, 130);
  ctx.strokeStyle = '#c9a86b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(430, 480, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(430, 480, 16, 0, Math.PI * 2);
  ctx.stroke();
  // ferry bell on its post
  ctx.fillStyle = '#8a6d2f';
  ctx.fillRect(872, 190, 16, 70);
  ctx.beginPath();
  ctx.moveTo(856, 250);
  ctx.lineTo(904, 250);
  ctx.lineTo(894, 210);
  ctx.lineTo(866, 210);
  ctx.closePath();
  ctx.fill();
  // tide chart board
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(150, 260, 70, 84);
  ctx.strokeStyle = '#5d4226';
  ctx.lineWidth = 3;
  ctx.strokeRect(150, 260, 70, 84);
  ctx.strokeStyle = '#274b63';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(158, 320);
  ctx.quadraticCurveTo(175, 290, 190, 308);
  ctx.quadraticCurveTo(205, 326, 212, 300);
  ctx.stroke();
  person(ctx, 640, 560, 1, '#3a5a6b', '#2c3e50', '#e8c39a');
}

function paintBeach(ctx, game) {
  const s = SCENES.beach;
  sky(ctx, s.sky);
  sun(ctx, 200, 140, 30, false);
  seaBand(ctx, s.sea, 280, 430);
  groundBand(ctx, s.ground, 430);
  // reef rocks
  ctx.fillStyle = '#3a3f45';
  ctx.beginPath();
  ctx.ellipse(1050, 440, 150, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(880, 455, 90, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  // tide pool
  ctx.fillStyle = '#4a90a8';
  ctx.beginPath();
  ctx.ellipse(640, 520, 110, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.ellipse(640, 512, 70, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  // silver fish in the pool
  ctx.fillStyle = '#dfe9ec';
  for (const [fx, fy] of [[600, 520], [655, 528], [690, 516]]) {
    ctx.beginPath();
    ctx.ellipse(fx, fy, 10, 4, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // spiral shell
  ctx.strokeStyle = '#b06a3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(735, 545, 10, 0, Math.PI * 1.6);
  ctx.stroke();
  // wreck timber
  ctx.fillStyle = '#6b4a2a';
  ctx.save();
  ctx.translate(300, 490);
  ctx.rotate(-0.25);
  ctx.fillRect(-80, -12, 160, 24);
  ctx.restore();
  ctx.strokeStyle = '#8a8f96';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(330, 470);
  ctx.quadraticCurveTo(345, 445, 330, 430);
  ctx.stroke();
  // the gull on its rock
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.ellipse(950, 240, 26, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.arc(968, 222, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(976, 222);
  ctx.lineTo(988, 225);
  ctx.lineTo(976, 228);
  ctx.closePath();
  ctx.fill();
  person(ctx, 480, 570, 1, '#3a5a6b', '#2c3e50', '#e8c39a');
}

function paintBase(ctx, game) {
  const s = SCENES.base;
  sky(ctx, s.sky);
  sun(ctx, 150, 130, 28, false);
  seaBand(ctx, s.sea, 340, 460);
  groundBand(ctx, s.ground, 460);
  // the tower
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath();
  ctx.moveTo(560, 460);
  ctx.lineTo(585, 120);
  ctx.lineTo(695, 120);
  ctx.lineTo(720, 460);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b03a2e';
  ctx.beginPath();
  ctx.moveTo(572, 300);
  ctx.lineTo(708, 300);
  ctx.lineTo(714, 360);
  ctx.lineTo(566, 360);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c3e50';
  ctx.fillRect(580, 80, 120, 44);
  ctx.fillStyle = game.flags.lampLit ? '#fff3b0' : '#3a4a5a';
  ctx.fillRect(592, 88, 96, 28);
  // door + logbook stand + crate
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(628, 390, 44, 70);
  ctx.fillStyle = '#7a5a35';
  ctx.fillRect(270, 330, 70, 10);
  ctx.fillRect(276, 340, 6, 60);
  ctx.fillRect(328, 340, 6, 60);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(272, 312, 66, 20);
  ctx.fillStyle = '#8a6d2f';
  ctx.fillRect(980, 440, 90, 56);
  ctx.strokeStyle = '#5d4226';
  ctx.lineWidth = 3;
  ctx.strokeRect(980, 440, 90, 56);
  ctx.beginPath();
  ctx.moveTo(980, 468);
  ctx.lineTo(1070, 468);
  ctx.stroke();
  // brass crank
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(700, 380, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(700, 380);
  ctx.lineTo(700, 340);
  ctx.stroke();
  person(ctx, 480, 560, 1, '#3a5a6b', '#2c3e50', '#e8c39a');
}

function paintLamp(ctx, game) {
  const s = SCENES.lamp;
  sky(ctx, s.sky);
  // round room: sea through the glass all around
  seaBand(ctx, s.sea, 300, 460);
  sun(ctx, 1060, 150, 30, game.flags.lampLit);
  groundBand(ctx, s.ground, 460);
  // glass mullions
  ctx.strokeStyle = '#2c3e50';
  ctx.lineWidth = 10;
  for (const x of [160, 420, 680, 940, 1180]) {
    ctx.beginPath();
    ctx.moveTo(x, 60);
    ctx.lineTo(x, 460);
    ctx.stroke();
  }
  // the great lamp
  const lit = game.flags.lampLit;
  if (lit) {
    const g = ctx.createRadialGradient(640, 300, 10, 640, 300, 260);
    g.addColorStop(0, 'rgba(255,244,180,0.9)');
    g.addColorStop(1, 'rgba(255,244,180,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(640, 300, 260, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#2c3e50';
  ctx.fillRect(600, 420, 80, 40);
  ctx.fillStyle = lit ? '#fff3b0' : '#8a97a8';
  ctx.beginPath();
  ctx.arc(640, 300, 78, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c3e50';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(640, 300, 78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(640, 222);
  ctx.lineTo(640, 378);
  ctx.moveTo(562, 300);
  ctx.lineTo(718, 300);
  ctx.stroke();
  if (game.flags.lampDressed) {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(610, 270, 14, 0, Math.PI * 2);
    ctx.arc(672, 330, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  // prism rack + fuse box
  ctx.fillStyle = '#7a5a35';
  ctx.fillRect(260, 380, 90, 70);
  ctx.fillStyle = game.flags.polished || game.inventory.includes('polished') ? '#cfe8f2' : '#8a97a8';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(272 + i * 26, 380);
    ctx.lineTo(284 + i * 26, 350);
    ctx.lineTo(296 + i * 26, 380);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#5d6b7a';
  ctx.fillRect(950, 350, 70, 60);
  ctx.fillStyle = '#e8a13a';
  ctx.fillRect(972, 366, 26, 26);
  person(ctx, 470, 560, 0.9, '#3a5a6b', '#2c3e50', '#e8c39a');
}

function paintCottage(ctx, game) {
  const s = SCENES.cottage;
  sky(ctx, s.sky);
  groundBand(ctx, s.ground, 440);
  // walls + window with the storm outside
  ctx.fillStyle = '#6b4a2e';
  ctx.fillRect(0, 36, W, 404);
  ctx.fillStyle = '#274b63';
  ctx.fillRect(90, 110, 180, 150);
  ctx.strokeStyle = '#3a2c1e';
  ctx.lineWidth = 8;
  ctx.strokeRect(90, 110, 180, 150);
  ctx.beginPath();
  ctx.moveTo(180, 110);
  ctx.lineTo(180, 260);
  ctx.moveTo(90, 185);
  ctx.lineTo(270, 185);
  ctx.stroke();
  ctx.fillStyle = 'rgba(240,200,120,0.7)';
  ctx.beginPath();
  ctx.arc(230, 150, 22, 0, Math.PI * 2);
  ctx.fill();
  // stove with fire
  ctx.fillStyle = '#2b2b2b';
  ctx.fillRect(340, 360, 90, 90);
  ctx.fillStyle = '#e8722a';
  ctx.beginPath();
  ctx.ellipse(385, 420, 22, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.ellipse(385, 425, 12, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  // kettle on the stove
  ctx.fillStyle = '#8a6d2f';
  ctx.beginPath();
  ctx.arc(385, 348, 16, 0, Math.PI * 2);
  ctx.fill();
  // table + radio
  ctx.fillStyle = '#7a5a35';
  ctx.fillRect(960, 380, 130, 12);
  ctx.fillRect(970, 392, 10, 58);
  ctx.fillRect(1070, 392, 10, 58);
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(985, 330, 80, 50);
  ctx.fillStyle = game.flags.radioPowered ? '#ffb347' : '#6b6b6b';
  ctx.beginPath();
  ctx.arc(1000, 348, 7, 0, Math.PI * 2);
  ctx.arc(1025, 348, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9c9c9';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1050, 330);
  ctx.lineTo(1075, 290);
  ctx.stroke();
  // Sari, mending a net by the stove
  person(ctx, 760, 520, 1.15, '#7a3a5a', '#5a2a42', '#e8c39a');
  ctx.strokeStyle = '#c9b183';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(730, 500);
  ctx.lineTo(800, 470);
  ctx.lineTo(810, 500);
  ctx.stroke();
  person(ctx, 560, 560, 1, '#3a5a6b', '#2c3e50', '#e8c39a');
}

function paintGarden(ctx, game) {
  const s = SCENES.garden;
  sky(ctx, s.sky);
  sun(ctx, 1100, 130, 30, false);
  groundBand(ctx, s.ground, 400);
  // lime trees
  for (const [tx, ty] of [[180, 380], [1080, 360]]) {
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(tx - 8, ty, 16, 90);
    ctx.fillStyle = '#2e6b34';
    ctx.beginPath();
    ctx.arc(tx, ty - 20, 55, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(tx - 40, ty + 5, 35, 0, Math.PI * 2);
    ctx.arc(tx + 40, ty + 5, 35, 0, Math.PI * 2);
    ctx.fill();
  }
  // garden beds
  ctx.fillStyle = '#3a2c1a';
  ctx.fillRect(220, 470, 180, 60);
  ctx.fillStyle = '#c0392b';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(245 + i * 28, 495, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#8a6d2f';
  ctx.fillRect(430, 500, 26, 30);
  // the well
  ctx.fillStyle = '#6b6b6b';
  ctx.beginPath();
  ctx.ellipse(640, 400, 90, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0a0a0a';
  ctx.beginPath();
  ctx.ellipse(640, 396, 66, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a5a35';
  ctx.fillRect(560, 300, 14, 110);
  ctx.fillRect(706, 300, 14, 110);
  ctx.beginPath();
  ctx.moveTo(540, 300);
  ctx.lineTo(740, 300);
  ctx.lineTo(720, 272);
  ctx.lineTo(560, 272);
  ctx.closePath();
  ctx.fill();
  if (game.flags.handle || game.solved.includes('handle')) {
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.arc(640, 360, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // beehive on its post
  ctx.fillStyle = '#5d4226';
  ctx.fillRect(994, 330, 12, 110);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(970, 330);
  ctx.lineTo(1030, 330);
  ctx.lineTo(1022, 290);
  ctx.lineTo(978, 290);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(976, 290);
  ctx.lineTo(1024, 290);
  ctx.lineTo(1018, 258);
  ctx.lineTo(982, 258);
  ctx.closePath();
  ctx.fill();
  person(ctx, 480, 560, 1, '#3a5a6b', '#2c3e50', '#e8c39a');
}

function paintCellar(ctx, game) {
  const s = SCENES.cellar;
  sky(ctx, s.sky);
  groundBand(ctx, s.ground, 440);
  // stone walls
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let y = 80; y < 440; y += 46) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  // barrels
  for (const [bx, by, bw] of [[330, 400, 90], [440, 410, 70]]) {
    ctx.fillStyle = '#6b4a2a';
    ctx.beginPath();
    ctx.ellipse(bx, by, bw / 2, 55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3a2c1a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(bx, by - 18, bw / 2 - 4, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#e8dcc0';
  ctx.font = '13px sans-serif';
  ctx.fillText('FOR THE NIGHT', 320, 380);
  ctx.fillText('THE LIGHT RETURNS', 296, 396);
  // the old sea chest
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(840, 400, 130, 70);
  ctx.fillStyle = '#5d4226';
  ctx.beginPath();
  ctx.ellipse(905, 400, 65, 22, 0, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = '#8a8f96';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(860, 400);
  ctx.lineTo(860, 470);
  ctx.moveTo(950, 400);
  ctx.lineTo(950, 470);
  ctx.stroke();
  if (game.solved.includes('cloth')) {
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(880, 380, 50, 14);
  }
  // a hanging lamp, unlit
  ctx.strokeStyle = '#3a3a3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 60);
  ctx.lineTo(640, 120);
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(640, 132, 10, 0, Math.PI * 2);
  ctx.fill();
  person(ctx, 560, 560, 1, '#3a5a6b', '#2c3e50', '#e8c39a');
}

function paintBoathouse(ctx, game) {
  const s = SCENES.boathouse;
  sky(ctx, s.sky);
  groundBand(ctx, s.ground, 430);
  // wooden walls
  ctx.fillStyle = '#5d4226';
  ctx.fillRect(0, 36, W, 394);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let x = 80; x < W; x += 110) {
    ctx.beginPath();
    ctx.moveTo(x, 36);
    ctx.lineTo(x, 430);
    ctx.stroke();
  }
  // the rowboat
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath();
  ctx.moveTo(480, 430);
  ctx.quadraticCurveTo(480, 520, 640, 530);
  ctx.quadraticCurveTo(800, 520, 800, 430);
  ctx.lineTo(760, 430);
  ctx.quadraticCurveTo(760, 490, 640, 496);
  ctx.quadraticCurveTo(520, 490, 520, 430);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d3a1a';
  for (const bx of [560, 640, 720]) ctx.fillRect(bx - 24, 440, 48, 10);
  // oars crossed above
  ctx.strokeStyle = '#8a6d2f';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(500, 300);
  ctx.lineTo(780, 380);
  ctx.moveTo(780, 300);
  ctx.lineTo(500, 380);
  ctx.stroke();
  // hanging lantern + coiled rope
  ctx.strokeStyle = '#3a3a3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1060, 60);
  ctx.lineTo(1060, 120);
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(1060, 134, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a86b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(220, 480, 26, 0, Math.PI * 2);
  ctx.stroke();
  person(ctx, 480, 560, 1, '#3a5a6b', '#2c3e50', '#e8c39a');
}

const PAINTERS = {
  jetty: paintJetty,
  beach: paintBeach,
  base: paintBase,
  lamp: paintLamp,
  cottage: paintCottage,
  garden: paintGarden,
  cellar: paintCellar,
  boathouse: paintBoathouse,
};

// ---- overlays: top bar, hotspots, exits, inventory, dialogue ----
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function drawHotspot(ctx, spot, pulse) {
  const r = 13 + Math.sin(pulse / 300 + spot.x) * 2;
  ctx.fillStyle = 'rgba(255,215,106,0.25)';
  ctx.beginPath();
  ctx.arc(spot.x, spot.y, r + 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(spot.x, spot.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c3e50';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('?', spot.x, spot.y + 5);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  const w = ctx.measureText(spot.label).width + 12;
  ctx.fillRect(spot.x - w / 2, spot.y - 34, w, 20);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(spot.label, spot.x, spot.y - 20);
}

function drawExits(ctx, game) {
  const exits = SCENES[game.scene].exits;
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  for (const [target, exit] of Object.entries(exits)) {
    const arrow = exit.x < 200 ? '◀' : exit.x > 1080 ? '▶' : '▲';
    const text = `${arrow} ${exit.label}`;
    const w = ctx.measureText(text).width + 30;
    const cx = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, exit.x));
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(cx - w / 2, exit.y - 14, w, 26);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(text, cx, exit.y + 4);
  }
}

function drawStrip(ctx, game, selected) {
  ctx.fillStyle = '#1e2c40';
  ctx.fillRect(0, STRIP_TOP, W, H - STRIP_TOP);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY — click an object, then click where it belongs', 16, STRIP_TOP + 22);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#c9d6e8';
  ctx.fillText(`Feats ${game.feats.size}/22   Actions ${game.actions}`, W - 16, STRIP_TOP + 22);
  const slotW = 150;
  const slotH = 62;
  const startX = 16;
  const startY = STRIP_TOP + 34;
  game.inventory.slice(0, 8).forEach((id, i) => {
    const x = startX + i * (slotW + 8);
    ctx.fillStyle = selected === id ? '#3a5a8f' : '#2c3e50';
    ctx.fillRect(x, startY, slotW, slotH);
    ctx.strokeStyle = selected === id ? '#ffd76a' : '#5a6b7a';
    ctx.lineWidth = selected === id ? 3 : 1;
    ctx.strokeRect(x, startY, slotW, slotH);
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(ITEMS[id].name, x + 8, startY + 22);
    ctx.fillStyle = '#c9d6e8';
    ctx.font = '11px sans-serif';
    const blurb = wrapText(ctx, ITEMS[id].blurb, slotW - 16);
    blurb.slice(0, 2).forEach((line, j) => ctx.fillText(line, x + 8, startY + 40 + j * 13));
  });
  if (game.inventory.length === 0) {
    ctx.fillStyle = '#7a8a9a';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('(empty — examine the world to find things)', startX, startY + 30);
  }
}

function drawDialogue(ctx, game) {
  if (!game.dialogue) return;
  // The dialogue bar sits at the top of the scene, over sky only, so
  // it never hides a hotspot, an exit or the keeper below it.
  ctx.fillStyle = 'rgba(10,16,28,0.88)';
  ctx.fillRect(60, 40, W - 120, 110);
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 2;
  ctx.strokeRect(60, 40, W - 120, 110);
  ctx.fillStyle = '#f2ead8';
  ctx.font = '16px sans-serif';
  ctx.textAlign = 'left';
  const lines = wrapText(ctx, game.dialogue, W - 160);
  lines.slice(0, 3).forEach((line, i) => ctx.fillText(line, 80, 68 + i * 20));
  if (game.lastFeat) {
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`★ Feat: ${game.lastFeat}`, W - 80, 140);
  }
}

function drawTopBar(ctx, game) {
  ctx.fillStyle = '#141c2c';
  ctx.fillRect(0, 0, W, SCENE_TOP);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`The Last Light of Pulau Karang — ${SCENES[game.scene].name}`, 16, 23);
  ctx.fillStyle = '#c9d6e8';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(SCENES[game.scene].tag, W - 16, 23);
}

function drawTitle(ctx, game) {
  ctx.fillStyle = 'rgba(10,16,28,0.92)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Last Light', W / 2, 220);
  ctx.fillText('of Pulau Karang', W / 2, 272);
  ctx.fillStyle = '#f2ead8';
  ctx.font = '18px sans-serif';
  ctx.fillText('A lighthouse keeper, a storm, and one dark lamp.', W / 2, 330);
  ctx.fillText('8 scenes · 21 clues · 19 combinations · 22 feats', W / 2, 362);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('— Click anywhere to begin —', W / 2, 440);
  ctx.fillStyle = '#c9d6e8';
  ctx.font = '14px sans-serif';
  ctx.fillText('Point and click: examine the gold marks, carry what you find,', W / 2, 500);
  ctx.fillText('combine objects in the strip below, and light the lamp before midnight.', W / 2, 522);
}

function drawWin(ctx, game) {
  ctx.fillStyle = 'rgba(10,16,28,0.9)';
  ctx.fillRect(0, 0, W, H);
  sun(ctx, W / 2, 200, 60, true);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 40px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LIGHT IS BACK', W / 2, 330);
  ctx.fillStyle = '#f2ead8';
  ctx.font = '19px sans-serif';
  ctx.fillText('The lamp wakes over Pulau Karang. Far out at sea, the supply boat', W / 2, 380);
  ctx.fillText('turns toward the light — and Sari is watching from the window, as always.', W / 2, 406);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`Score ${game.score ?? 0} · ${game.feats.size}/22 feats · ${game.actions} actions`, W / 2, 470);
  ctx.fillStyle = '#c9d6e8';
  ctx.font = '15px sans-serif';
  ctx.fillText('Click anywhere to play again.', W / 2, 520);
}

export function draw(ctx, game, selected, now) {
  ctx.clearRect(0, 0, W, H);
  if (!game.started) {
    drawTitle(ctx, game);
    return;
  }
  if (game.won) {
    drawWin(ctx, game);
    return;
  }
  PAINTERS[game.scene](ctx, game);
  for (const spot of HOTSPOTS.filter((h) => h.scene === game.scene)) {
    drawHotspot(ctx, spot, now);
  }
  drawDialogue(ctx, game);
  drawExits(ctx, game);
  drawTopBar(ctx, game);
  drawStrip(ctx, game, selected);
}
