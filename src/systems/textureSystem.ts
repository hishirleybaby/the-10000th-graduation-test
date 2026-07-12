import * as THREE from 'three';

export function generateSurrealWallTexture(
  width = 512,
  height = 512,
  variant: 'cherry_blossom' | 'sunlit_meadow' | 'aurora_sky' | 'water_garden' | 'cloud_palace' = 'cherry_blossom'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  switch (variant) {
    case 'cherry_blossom':
      drawCherryBlossom(ctx, width, height);
      break;
    case 'sunlit_meadow':
      drawSunlitMeadow(ctx, width, height);
      break;
    case 'aurora_sky':
      drawAuroraSky(ctx, width, height);
      break;
    case 'water_garden':
      drawWaterGarden(ctx, width, height);
      break;
    case 'cloud_palace':
      drawCloudPalace(ctx, width, height);
      break;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawCherryBlossom(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  // Soft pink sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#fff5f5');
  sky.addColorStop(0.4, '#ffe8ec');
  sky.addColorStop(0.7, '#ffd6e0');
  sky.addColorStop(1, '#fce4ec');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Gentle sun glow
  const sun = ctx.createRadialGradient(w * 0.7, h * 0.25, 0, w * 0.7, h * 0.25, w * 0.4);
  sun.addColorStop(0, 'rgba(255,240,240,0.6)');
  sun.addColorStop(0.5, 'rgba(255,220,220,0.15)');
  sun.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);

  // Branch silhouettes
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    const bx = w * 0.1 + i * w * 0.25;
    const by = h * 0.6 + Math.random() * h * 0.3;
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(bx + 40, by - 80, bx + 100, by - 30);
    ctx.quadraticCurveTo(bx + 60, by - 50, bx + 80, by - 100);
    ctx.strokeStyle = 'rgba(180, 140, 140, 0.5)';
    ctx.lineWidth = 4;
    ctx.stroke();
    // Thinner branches
    ctx.beginPath();
    ctx.moveTo(bx + 50, by - 50);
    ctx.quadraticCurveTo(bx + 30, by - 90, bx + 10, by - 120);
    ctx.strokeStyle = 'rgba(180, 140, 140, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Cherry blossom petals floating
  for (let i = 0; i < 60; i++) {
    const px = Math.random() * w;
    const py = Math.random() * h;
    const r = 2 + Math.random() * 5;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${240 + Math.random() * 15}, ${180 + Math.random() * 40}, ${200 + Math.random() * 30}, ${0.4 + Math.random() * 0.4})`;
    ctx.fill();
    // Petal glow
    const glow = ctx.createRadialGradient(px, py, 0, px, py, r * 2);
    glow.addColorStop(0, 'rgba(255, 210, 220, 0.3)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(px - r * 2, py - r * 2, r * 4, r * 4);
  }
}

function drawSunlitMeadow(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  // Golden sky
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#fff8e1');
  sky.addColorStop(0.3, '#ffecb3');
  sky.addColorStop(0.6, '#ffe082');
  sky.addColorStop(1, '#c8e6c9');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Sun
  const sun = ctx.createRadialGradient(w * 0.5, h * 0.3, 0, w * 0.5, h * 0.3, w * 0.3);
  sun.addColorStop(0, 'rgba(255,255,240,0.8)');
  sun.addColorStop(0.3, 'rgba(255,248,220,0.3)');
  sun.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);

  // Rolling meadow hills
  for (let hill = 0; hill < 3; hill++) {
    ctx.beginPath();
    const hy = h * 0.55 + hill * h * 0.15;
    ctx.moveTo(0, hy + 30);
    for (let x = 0; x < w; x += 20) {
      ctx.lineTo(x, hy + Math.sin(x * 0.008 + hill) * 25);
    }
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = `rgba(${140 + hill * 30}, ${200 - hill * 15}, ${140 + hill * 20}, 0.6)`;
    ctx.fill();
  }

  // Wildflowers
  for (let i = 0; i < 50; i++) {
    const fx = Math.random() * w;
    const fy = h * 0.55 + Math.random() * h * 0.4;
    ctx.beginPath();
    ctx.arc(fx, fy, 1.5 + Math.random() * 3, 0, Math.PI * 2);
    const colors = ['#fff176', '#ff8a80', '#b39ddb', '#ffffff', '#ffcc80'];
    ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
    ctx.fill();
  }
}

function drawAuroraSky(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  // Dawn sky
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#e8f5e9');
  sky.addColorStop(0.3, '#b2dfdb');
  sky.addColorStop(0.6, '#80cbc4');
  sky.addColorStop(1, '#fff8e1');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Aurora ribbons
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    const ax = w * 0.15 + i * w * 0.14;
    ctx.moveTo(ax, h * 0.05);
    ctx.quadraticCurveTo(ax + 40, h * 0.25, ax - 10, h * 0.45);
    ctx.quadraticCurveTo(ax - 30, h * 0.3, ax - 20, h * 0.1);
    ctx.closePath();
    const alphas = [0.08, 0.06, 0.1, 0.07, 0.09, 0.05];
    ctx.fillStyle = `rgba(180, 230, 210, ${alphas[i]})`;
    ctx.fill();
  }

  // Light particles
  for (let i = 0; i < 30; i++) {
    const px = Math.random() * w;
    const py = Math.random() * h * 0.6;
    ctx.beginPath();
    ctx.arc(px, py, 1 + Math.random() * 2, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${0.3 + Math.random() * 0.4})`;
    ctx.fill();
  }
}

function drawWaterGarden(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  // Water gradient
  const water = ctx.createLinearGradient(0, 0, 0, h);
  water.addColorStop(0, '#e0f7fa');
  water.addColorStop(0.4, '#b2ebf2');
  water.addColorStop(0.6, '#80deea');
  water.addColorStop(1, '#4dd0e1');
  ctx.fillStyle = water;
  ctx.fillRect(0, 0, w, h);

  // Ripple circles
  for (let i = 0; i < 12; i++) {
    const rx = Math.random() * w;
    const ry = Math.random() * h;
    for (let r = 0; r < 3; r++) {
      ctx.beginPath();
      ctx.arc(rx, ry, 10 + r * 30 + Math.random() * 10, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // Lily pads
  for (let i = 0; i < 8; i++) {
    const lx = Math.random() * w;
    const ly = Math.random() * h;
    ctx.beginPath();
    ctx.arc(lx, ly, 15 + Math.random() * 20, 0, Math.PI * 1.8);
    ctx.fillStyle = `rgba(100, 180, 120, ${0.3 + Math.random() * 0.2})`;
    ctx.fill();
    // Lotus flower
    const fx = lx + (Math.random() - 0.5) * 10;
    const fy = ly + (Math.random() - 0.5) * 10;
    for (let p = 0; p < 5; p++) {
      ctx.beginPath();
      const angle = (p / 5) * Math.PI * 2;
      ctx.ellipse(fx, fy, 3, 8, angle, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${240 + Math.random() * 15}, ${180 + Math.random() * 40}, ${200 + Math.random() * 55}, 0.5)`;
      ctx.fill();
    }
  }
}

function drawCloudPalace(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  // Ethereal sky
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#ffffff');
  sky.addColorStop(0.3, '#f3e5f5');
  sky.addColorStop(0.6, '#e1bee7');
  sky.addColorStop(1, '#fce4ec');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Fluffy clouds
  for (let c = 0; c < 10; c++) {
    const cx = Math.random() * w;
    const cy = Math.random() * h * 0.7;
    for (let b = 0; b < 5; b++) {
      const bx = cx + (Math.random() - 0.5) * 100;
      const by = cy + (Math.random() - 0.5) * 40;
      const br = 20 + Math.random() * 50;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.fill();
    }
  }

  // Floating light orbs
  for (let i = 0; i < 20; i++) {
    const ox = Math.random() * w;
    const oy = Math.random() * h;
    const orb = ctx.createRadialGradient(ox, oy, 0, ox, oy, 15);
    orb.addColorStop(0, 'rgba(255, 220, 240, 0.5)');
    orb.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = orb;
    ctx.fillRect(ox - 15, oy - 15, 30, 30);
  }
}

export function getWallTextures() {
  return {
    front: generateSurrealWallTexture(512, 512, 'aurora_sky'),
    back: generateSurrealWallTexture(512, 512, 'aurora_sky'),
    left: generateSurrealWallTexture(512, 512, 'aurora_sky'),
    right: generateSurrealWallTexture(512, 512, 'aurora_sky'),
    ceiling: generateSurrealWallTexture(512, 512, 'aurora_sky'),
  };
}

export function getDarkWallTextures() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#2a2a30';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 10; i++) {
    ctx.beginPath();
    const sx = Math.random() * 512;
    const sy = Math.random() * 512;
    ctx.moveTo(sx, sy);
    for (let s = 0; s < 3; s++) {
      ctx.lineTo(sx + (Math.random() - 0.5) * 150, sy + (Math.random() - 0.5) * 150);
    }
    ctx.strokeStyle = `rgba(200, 180, 200, 0.08)`;
    ctx.lineWidth = 1 + Math.random() * 2;
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return { front: tex, back: tex, left: tex, right: tex };
}
