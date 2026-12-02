// Sprout Hollow — everything the player sees, painted on one canvas.
// The garden is the hero: soil beds, crops at every stage, a watering can in
// hand, seed and harvest shelves, and the season calendar along the top.

import {
  BED_GAP_X, BED_GAP_Y, BEDS, CANVAS_H, CANVAS_W, CAN_CAPACITY,
  COIN_GOAL, CROPS, CROP_ORDER, DAY_SECONDS, DAYS_PER_SEASON,
  GARDEN_X, GARDEN_Y, PLOTS_PER_BED, PLOT_H, PLOT_W, SEASON_NAMES,
  TOTAL_DAYS, WEATHER,
} from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const SEASON_COLOURS = ['#8fce6e', '#f2c14e', '#e08a3c', '#9fc6e8'];
const SKY = ['#bfe3a8', '#ffe9a8', '#f7c98b', '#dfeef7'];

// Sidebar geometry, shared with the hit tests below.
const SIDE_X = 1010;
const SIDE_W = 230;
const PACKET_H = 52;
const PACKET_Y0 = 200;
const TOOL_Y = 516;
const POND = { x: SIDE_X, y: 596, w: SIDE_W, h: 44 };
const END_DAY = { x: SIDE_X, y: 652, w: SIDE_W, h: 44 };

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function plotRect(bed, plot) {
  const x = GARDEN_X + plot * (PLOT_W + BED_GAP_X);
  const y = GARDEN_Y + bed * (PLOT_H + BED_GAP_Y);
  return { x, y, w: PLOT_W, h: PLOT_H };
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let hover = null;

  function setHover(point) { hover = point; }

  function plotAtPoint(x, y) {
    for (let b = 0; b < BEDS; b += 1) {
      for (let p = 0; p < PLOTS_PER_BED; p += 1) {
        const r = plotRect(b, p);
        if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return { bed: b, plot: p };
      }
    }
    return null;
  }

  function packetAtPoint(x, y) {
    for (let i = 0; i < CROP_ORDER.length; i += 1) {
      const r = { x: SIDE_X, y: PACKET_Y0 + i * (PACKET_H + 8), w: SIDE_W, h: PACKET_H };
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return CROP_ORDER[i];
    }
    return null;
  }

  function toolAtPoint(x, y) {
    const tools = ['can', 'seed', 'shovel'];
    for (let i = 0; i < 3; i += 1) {
      const r = { x: SIDE_X + i * 78, y: TOOL_Y, w: 70, h: 40 };
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return tools[i];
    }
    return null;
  }

  function inRect(x, y, r) {
    return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
  }

  // ---- crop drawing: one little plant per stage, recognisable at a glance ----
  function drawCrop(cx, cy, key, stage, pest, withered) {
    const crop = CROPS[key];
    ctx.save();
    ctx.translate(cx, cy);
    if (withered) {
      ctx.strokeStyle = '#8a6d3b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-14, -8, -20, 4);
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(14, -6, 18, 8);
      ctx.stroke();
      ctx.restore();
      return;
    }
    if (stage === 0) {
      // Seed: three dots tucked into the soil.
      ctx.fillStyle = '#5a3d24';
      [-8, 0, 8].forEach((dx) => { ctx.beginPath(); ctx.arc(dx, 2, 3, 0, Math.PI * 2); ctx.fill(); });
    } else if (stage === 1) {
      // Sprout: two small leaves.
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.quadraticCurveTo(-10, -10, -16, -14);
      ctx.moveTo(0, 2);
      ctx.quadraticCurveTo(10, -10, 16, -14);
      ctx.stroke();
    } else {
      // Stem with leaves, growing taller each stage.
      const h = stage === 2 ? 16 : stage === 3 ? 26 : 32;
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.lineTo(0, -h);
      ctx.stroke();
      ctx.fillStyle = crop.leaf;
      ctx.beginPath();
      ctx.ellipse(-9, -h * 0.55, 9, 5, -0.6, 0, Math.PI * 2);
      ctx.ellipse(9, -h * 0.7, 9, 5, 0.6, 0, Math.PI * 2);
      ctx.fill();
      if (stage >= 3) {
        // Fruit: small at mature, plump and glowing when ready.
        const r = stage === 4 ? 11 : 7;
        if (stage === 4) {
          ctx.fillStyle = 'rgba(255, 215, 90, 0.35)';
          ctx.beginPath(); ctx.arc(0, -h - 6, 18, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = crop.colour;
        ctx.beginPath(); ctx.arc(-6, -h - 4, r * 0.8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(7, -h - 8, r, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(0, -h - 16, r * 0.7, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (pest) {
      ctx.fillStyle = '#222';
      ctx.beginPath(); ctx.arc(14, -4, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e33e2b';
      ctx.beginPath(); ctx.arc(12, -6, 2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(16, -6, 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawPlot(p, bed, plot) {
    const r = plotRect(bed, plot);
    const moist = p.moisture > 0;
    ctx.fillStyle = moist ? '#6b4a2b' : '#8a6238';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    // Furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
    ctx.lineWidth = 2;
    for (let i = 1; i <= 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(r.x + 8, r.y + (r.h / 4) * i);
      ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 4) * i);
      ctx.stroke();
    }
    if (moist) {
      ctx.fillStyle = 'rgba(70, 140, 220, 0.25)';
      roundRect(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 8);
      ctx.fill();
    }
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2 + 12;
    if (p.crop) drawCrop(cx, cy, p.crop, p.stage, p.pest, p.withered);
    else if (p.withered) drawCrop(cx, cy, 'carrot', 0, false, true);
    if (p.crop && p.stage >= 4) {
      ctx.fillStyle = '#ffd75a';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('READY!', cx, r.y + 16);
    }
    if (hover) {
      const hit = plotAtPoint(hover.x, hover.y);
      if (hit && hit.bed === bed && hit.plot === plot) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12);
        ctx.stroke();
      }
    }
  }

  function drawCalendar(s, seasonIdx) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    roundRect(ctx, 40, 76, 1200, 64, 12);
    ctx.fill();
    ctx.fillStyle = '#333';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${SEASON_NAMES[seasonIdx]} — Day ${s.day} of ${TOTAL_DAYS}`, 56, 100);
    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#666';
    const w = WEATHER[s.weather];
    ctx.fillText(`${w.name} today${w.waters ? ' — rain waters every plot!' : ''}`, 56, 122);
    // 28 day cells: past days filled, today outlined, season bands coloured.
    const cellW = 20;
    const startX = 560;
    for (let d = 1; d <= TOTAL_DAYS; d += 1) {
      const si = Math.floor((d - 1) / DAYS_PER_SEASON);
      const x = startX + (d - 1) * (cellW + 3);
      ctx.fillStyle = d < s.day ? SEASON_COLOURS[si] : '#e8e2d4';
      if (d === s.day) ctx.fillStyle = '#ffd75a';
      roundRect(ctx, x, 88, cellW, 34, 6);
      ctx.fill();
      if (d === s.day) {
        ctx.strokeStyle = '#b8860b';
        ctx.lineWidth = 2;
        roundRect(ctx, x, 88, cellW, 34, 6);
        ctx.stroke();
      }
      ctx.fillStyle = '#444';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(d), x + cellW / 2, 110);
    }
    ctx.textAlign = 'left';
  }

  function drawSidebar(s, seasonIdx) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    roundRect(ctx, SIDE_X - 12, 152, SIDE_W + 24, 560, 14);
    ctx.fill();
    ctx.fillStyle = '#333';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Seed Packets', SIDE_X, 180);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#777';
    ctx.fillText('Click a packet, then a plot.', SIDE_X, 196);
    for (let i = 0; i < CROP_ORDER.length; i += 1) {
      const key = CROP_ORDER[i];
      const crop = CROPS[key];
      const y = PACKET_Y0 + i * (PACKET_H + 8);
      const selected = s.selectedCrop === key;
      ctx.fillStyle = selected ? '#fff3c4' : '#f7f3e8';
      roundRect(ctx, SIDE_X, y, SIDE_W, PACKET_H, 10);
      ctx.fill();
      if (selected) {
        ctx.strokeStyle = '#d9a400';
        ctx.lineWidth = 2;
        roundRect(ctx, SIDE_X, y, SIDE_W, PACKET_H, 10);
        ctx.stroke();
      }
      // Packet art: a mini plant + fruit.
      ctx.fillStyle = crop.colour;
      ctx.beginPath(); ctx.arc(SIDE_X + 24, y + 26, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(i + 1), SIDE_X + 24, y + 30);
      ctx.fillStyle = '#333';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'left';
      const seasonTag = crop.season === seasonIdx ? ' ★ in season' : '';
      ctx.fillText(`${crop.name}${seasonTag}`, SIDE_X + 44, y + 20);
      ctx.font = '12px sans-serif';
      ctx.fillStyle = '#666';
      ctx.fillText(`x${s.seeds[key]} seeds · ${crop.days}d · sells ${crop.price}c · buy ${crop.seedCost}c`, SIDE_X + 44, y + 38);
      ctx.textAlign = 'left';
    }
    // Tools row.
    const tools = [
      { id: 'can', label: '💧 Can', hint: 'W' },
      { id: 'seed', label: '🌱 Seed', hint: 'S' },
      { id: 'shovel', label: '🪓 Clear', hint: 'X' },
    ];
    ctx.fillStyle = '#333';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('Tools', SIDE_X, TOOL_Y - 8);
    tools.forEach((t, i) => {
      const x = SIDE_X + i * 78;
      const active = s.tool === t.id;
      ctx.fillStyle = active ? '#cfe8b8' : '#eef0e6';
      roundRect(ctx, x, TOOL_Y, 70, 40, 10);
      ctx.fill();
      if (active) {
        ctx.strokeStyle = '#4a7c2f';
        ctx.lineWidth = 2;
        roundRect(ctx, x, TOOL_Y, 70, 40, 10);
        ctx.stroke();
      }
      ctx.fillStyle = '#333';
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(t.label, x + 35, TOOL_Y + 25);
      ctx.textAlign = 'left';
    });
    // Watering can gauge + pond refill.
    ctx.fillStyle = '#333';
    ctx.font = '13px sans-serif';
    ctx.fillText(`Watering can: ${s.can}/${CAN_CAPACITY}`, SIDE_X, 572);
    ctx.fillStyle = '#dfe9f5';
    roundRect(ctx, SIDE_X, 578, SIDE_W, 10, 5);
    ctx.fill();
    ctx.fillStyle = '#4a90d9';
    roundRect(ctx, SIDE_X, 578, (SIDE_W * s.can) / CAN_CAPACITY, 10, 5);
    ctx.fill();
    ctx.fillStyle = s.can > 0 ? '#4a90d9' : '#9aa5b1';
    roundRect(ctx, POND.x, POND.y, POND.w, POND.h, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🏞 Refill at the pond', POND.x + POND.w / 2, POND.y + 28);
    ctx.fillStyle = '#4a7c2f';
    roundRect(ctx, END_DAY.x, END_DAY.y, END_DAY.w, END_DAY.h, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText('🌙 End Day  (E)', END_DAY.x + END_DAY.w / 2, END_DAY.y + 28);
    ctx.textAlign = 'left';
  }

  function drawWateringCan(x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#4a90d9';
    roundRect(ctx, -16, -12, 30, 22, 6);
    ctx.fill();
    ctx.strokeStyle = '#3570a8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(14, -6);
    ctx.lineTo(30, -18);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-16, -4);
    ctx.quadraticCurveTo(-30, -8, -28, 4);
    ctx.stroke();
    ctx.fillStyle = '#7fb8e8';
    ctx.beginPath();
    ctx.arc(32, -20, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawPlay(s, seasonIdx, best) {
    const season = seasonIdx;
    ctx.fillStyle = SKY[season];
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    // Rolling hills behind the beds.
    ctx.fillStyle = 'rgba(90, 160, 90, 0.55)';
    ctx.beginPath();
    ctx.moveTo(0, 640);
    ctx.quadraticCurveTo(320, 580, 640, 630);
    ctx.quadraticCurveTo(960, 680, 1280, 620);
    ctx.lineTo(1280, 800);
    ctx.lineTo(0, 800);
    ctx.closePath();
    ctx.fill();
    // Header.
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    roundRect(ctx, 40, 14, 1200, 52, 12);
    ctx.fill();
    ctx.fillStyle = '#2f5d23';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('🌻 Sprout Hollow', 56, 48);
    ctx.font = '15px sans-serif';
    ctx.fillStyle = '#555';
    ctx.fillText('Plant · Water · Harvest — reach 300 coins before the season ends!', 300, 47);
    ctx.textAlign = 'right';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = '#8a6d1b';
    ctx.fillText(`🪙 ${s.coins} coins`, 1224, 48);
    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#777';
    ctx.fillText(`Best: ${best}`, 1224, 66);
    ctx.textAlign = 'left';

    drawCalendar(s, season);

    // Beds.
    for (let b = 0; b < BEDS; b += 1) {
      ctx.fillStyle = '#333';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(`Bed ${b + 1}`, GARDEN_X, GARDEN_Y + b * (PLOT_H + BED_GAP_Y) - 6);
      for (let p = 0; p < PLOTS_PER_BED; p += 1) drawPlot(s.plots[b * PLOTS_PER_BED + p], b, p);
    }

    drawSidebar(s, season);

    // Harvest shelf under the beds.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    roundRect(ctx, 40, 620, 920, 56, 12);
    ctx.fill();
    ctx.fillStyle = '#333';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('Harvest basket:', 56, 644);
    ctx.font = '13px sans-serif';
    let hx = 190;
    for (const key of CROP_ORDER) {
      ctx.fillStyle = CROPS[key].colour;
      ctx.beginPath(); ctx.arc(hx, 640, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#333';
      ctx.fillText(`${CROPS[key].name} x${s.harvest[key]}`, hx + 12, 644);
      hx += 130;
    }
    ctx.fillStyle = '#777';
    ctx.fillText(`Day ends in ${Math.max(0, Math.ceil(DAY_SECONDS - s.dayClock))}s — or press E`, 56, 666);

    // Message bar.
    ctx.fillStyle = 'rgba(47, 93, 35, 0.92)';
    roundRect(ctx, 40, 688, 1200, 44, 12);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '15px sans-serif';
    ctx.fillText(s.message, 56, 716);

    // Watering can follows the pointer when that tool is in hand.
    if (s.tool === 'can' && hover && !s.over) drawWateringCan(hover.x, hover.y);
  }

  function drawTitle(s, best) {
    ctx.fillStyle = '#bfe3a8';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = '#2f5d23';
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🌻 Sprout Hollow', CANVAS_W / 2, 200);
    ctx.font = '24px sans-serif';
    ctx.fillStyle = '#4a6b35';
    ctx.fillText('A tiny gardening game — plant, water, harvest, and beat the season!', CANVAS_W / 2, 250);
    // A little preview garden.
    for (let i = 0; i < 5; i += 1) {
      const x = 340 + i * 150;
      ctx.fillStyle = '#8a6238';
      roundRect(ctx, x, 330, 120, 90, 10);
      ctx.fill();
      drawCrop(x + 60, 390, CROP_ORDER[i], i, false, false);
    }
    ctx.fillStyle = '#333';
    ctx.font = '18px sans-serif';
    ctx.fillText('Click a seed packet, plant it in a plot, keep it watered, harvest when it glows.', CANVAS_W / 2, 480);
    ctx.fillText('Rain waters for free. Pests nibble — click them to squash. In-season crops pay 1.5×.', CANVAS_W / 2, 512);
    ctx.font = 'bold 22px sans-serif';
    ctx.fillStyle = '#2f5d23';
    ctx.fillText('Click or press Space to start  ·  Goal: 300 coins in 28 days', CANVAS_W / 2, 580);
    ctx.font = '15px sans-serif';
    ctx.fillStyle = '#777';
    ctx.fillText(`Best season: ${best} coins`, CANVAS_W / 2, 620);
    ctx.textAlign = 'left';
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Paused', CANVAS_W / 2, CANVAS_H / 2 - 10);
    ctx.font = '18px sans-serif';
    ctx.fillText('Press P to keep gardening.', CANVAS_W / 2, CANVAS_H / 2 + 30);
    ctx.textAlign = 'left';
  }

  function drawOver(s, best) {
    ctx.fillStyle = s.won ? '#cfe8b8' : '#e8d9b8';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = '#2f5d23';
    ctx.font = 'bold 52px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.won ? '🎉 Season Triumph!' : '🍂 Season Over', CANVAS_W / 2, 240);
    ctx.font = '24px sans-serif';
    ctx.fillStyle = '#333';
    ctx.fillText(`You finished with ${s.coins} coins (goal: ${COIN_GOAL}).`, CANVAS_W / 2, 300);
    ctx.fillText(`${s.harvested} crops harvested · ${s.planted} planted · ${s.watered} waterings`, CANVAS_W / 2, 340);
    ctx.font = '18px sans-serif';
    ctx.fillStyle = '#666';
    ctx.fillText(`Best season: ${best} coins`, CANVAS_W / 2, 380);
    ctx.font = 'bold 22px sans-serif';
    ctx.fillStyle = '#2f5d23';
    ctx.fillText('Click or press Space to plant a new season', CANVAS_W / 2, 450);
    ctx.textAlign = 'left';
  }

  function draw(s, screen, best) {
    const seasonIdx = Math.floor((s.day - 1) / DAYS_PER_SEASON) % SEASON_NAMES.length;
    if (screen === SCREEN_TITLE) drawTitle(s, best);
    else if (screen === SCREEN_OVER) { drawPlay(s, seasonIdx, best); drawOver(s, best); }
    else if (screen === SCREEN_PAUSED) { drawPlay(s, seasonIdx, best); drawPaused(); }
    else drawPlay(s, seasonIdx, best);
  }

  return {
    draw,
    setHover,
    plotAtPoint,
    packetAtPoint,
    toolAtPoint,
    pondAt: (x, y) => inRect(x, y, POND),
    endDayAt: (x, y) => inRect(x, y, END_DAY),
    sidebarAt: (x) => x >= SIDE_X - 12,
  };
}
