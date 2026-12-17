import * as THREE from "three";

export interface StreetTextureBundle {
  concreteMap: THREE.CanvasTexture;
  concreteNormal: THREE.CanvasTexture;
  concreteRoughness: THREE.CanvasTexture;
  asphaltMap: THREE.CanvasTexture;
  asphaltNormal: THREE.CanvasTexture;
  asphaltRoughness: THREE.CanvasTexture;
  crosswalkMap: THREE.CanvasTexture;
  crosswalkNormal: THREE.CanvasTexture;
  dappledGobo: THREE.CanvasTexture;
  beamGobo: THREE.CanvasTexture;
}

function hash2d(ix: number, iy: number, seed: number): number {
  let n = (ix * 374761393 + iy * 668265263 + seed * 1442695041) | 0;
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function valueNoise(x: number, y: number, period: number, seed: number): number {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const px0 = ((x0 % period) + period) % period;
  const py0 = ((y0 % period) + period) % period;
  const px1 = (px0 + 1) % period;
  const py1 = (py0 + 1) % period;

  const a = hash2d(px0, py0, seed);
  const b = hash2d(px1, py0, seed);
  const c = hash2d(px0, py1, seed);
  const d = hash2d(px1, py1, seed);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbmTileable(
  u: number,
  v: number,
  baseFreq: number,
  octaves: number,
  seed: number
): number {
  let val = 0;
  let amp = 0.5;
  let freq = baseFreq;
  let norm = 0;
  for (let o = 0; o < octaves; o++) {
    val += amp * valueNoise(u * freq, v * freq, freq, seed + o * 31);
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return val / norm;
}

function heightToNormalTexture(
  height: Float32Array,
  size: number,
  strength: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const data = img.data;

  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;

      const dX = (height[y * size + xp] - height[y * size + xm]) * strength;
      const dY = (height[yp * size + x] - height[ym * size + x]) * strength;
      const nx = -dX;
      const ny = -dY;
      const nz = 1.0;
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz);

      const idx = (y * size + x) * 4;
      data[idx] = Math.round(((nx / len) * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function buildConcrete(): {
  map: THREE.CanvasTexture;
  normal: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
} {
  const size = 1024;
  const height = new Float32Array(size * size);

  const mapCanvas = document.createElement("canvas");
  mapCanvas.width = size;
  mapCanvas.height = size;
  const ctx = mapCanvas.getContext("2d")!;
  const mapImg = ctx.createImageData(size, size);

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext("2d")!;
  const roughImg = rctx.createImageData(size, size);

  // Build organic multi-scale concrete stone + dampness + fine grain
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const macro = fbmTileable(u, v, 4, 4, 101);
      const mid = fbmTileable(u, v, 16, 3, 211);
      const grain = hash2d(x, y, 307);

      // Subtle moisture & warm limestone tone (#565046 base)
      const stain = macro * 0.65 + mid * 0.35;
      let baseLuma = 64 + stain * 36 + (grain - 0.5) * 10;
      let r = baseLuma * 1.06;
      let g = baseLuma * 1.00;
      let b = baseLuma * 0.89;

      // Heightfield for normal map
      let h = stain * 0.35 + grain * 0.14;
      // Smoother worn stone on higher patches, rougher in pits
      let rough = 135 + (1 - stain) * 75 + (grain - 0.5) * 28;

      // Left-edge metal storm-drain curb/grate (x < 78px)
      if (x < 78) {
        const slot = ((y + x * 0.38) % 24 + 24) % 24;
        const isGap = x > 10 && x < 68 && slot < 10;
        if (isGap) {
          r = 12;
          g = 12;
          b = 11;
          h = 0.0;
          rough = 240;
        } else {
          r = 46 + (grain - 0.5) * 8;
          g = 45 + (grain - 0.5) * 8;
          b = 42 + (grain - 0.5) * 8;
          h = 0.62 + grain * 0.05;
          rough = 115;
        }
      }

      const idx = (y * size + x) * 4;
      mapImg.data[idx] = Math.max(0, Math.min(255, r));
      mapImg.data[idx + 1] = Math.max(0, Math.min(255, g));
      mapImg.data[idx + 2] = Math.max(0, Math.min(255, b));
      mapImg.data[idx + 3] = 255;

      roughImg.data[idx] = roughImg.data[idx + 1] = roughImg.data[idx + 2] = Math.max(
        40,
        Math.min(255, rough)
      );
      roughImg.data[idx + 3] = 255;
      height[y * size + x] = h;
    }
  }

  ctx.putImageData(mapImg, 0, 0);
  rctx.putImageData(roughImg, 0, 0);

  // Draw crisp beveled concrete slab expansion joints + organic hairline cracks
  const drawSeam = (x1: number, y1: number, x2: number, y2: number) => {
    // Dark recessed joint
    ctx.strokeStyle = "rgba(14, 13, 11, 0.85)";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Subtle bright chamfered edge lip catching light
    ctx.strokeStyle = "rgba(135, 126, 110, 0.25)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x1 + 3, y1 + 3);
    ctx.lineTo(x2 + 3, y2 + 3);
    ctx.stroke();

    // Carve into heightfield & roughness
    const steps = 1024;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sx = Math.round(x1 + (x2 - x1) * t);
      const sy = Math.round(y1 + (y2 - y1) * t);
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          const px = ((sx + ox) % size + size) % size;
          const py = ((sy + oy) % size + size) % size;
          height[py * size + px] *= 0.2;
        }
      }
    }
  };

  drawSeam(size * 0.26, 0, size * 0.275, size);
  drawSeam(size * 0.71, 0, size * 0.725, size);
  drawSeam(0, size * 0.30, size, size * 0.285);
  drawSeam(0, size * 0.80, size, size * 0.785);

  // Subtle branching hairline cracks
  ctx.strokeStyle = "rgba(20, 18, 15, 0.62)";
  ctx.lineWidth = 1.6;
  let cx = size * 0.16;
  let cy = size * 0.42;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  for (let i = 0; i < 26; i++) {
    cx += 16 + hash2d(i, 1, 55) * 14;
    cy += (hash2d(i, 2, 55) - 0.6) * 18;
    ctx.lineTo(cx, cy);
  }
  ctx.stroke();

  const map = new THREE.CanvasTexture(mapCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const roughness = new THREE.CanvasTexture(roughCanvas);
  roughness.wrapS = THREE.RepeatWrapping;
  roughness.wrapT = THREE.RepeatWrapping;

  const normal = heightToNormalTexture(height, size, 3.2);
  return { map, normal, roughness };
}

function buildAsphaltAndCrosswalk(): {
  asphaltMap: THREE.CanvasTexture;
  asphaltNormal: THREE.CanvasTexture;
  asphaltRoughness: THREE.CanvasTexture;
  crosswalkMap: THREE.CanvasTexture;
  crosswalkNormal: THREE.CanvasTexture;
} {
  const size = 1024;
  const height = new Float32Array(size * size);
  const cwHeight = new Float32Array(size * size);

  const aCanvas = document.createElement("canvas");
  aCanvas.width = size;
  aCanvas.height = size;
  const actx = aCanvas.getContext("2d")!;
  const aImg = actx.createImageData(size, size);

  const rCanvas = document.createElement("canvas");
  rCanvas.width = size;
  rCanvas.height = size;
  const rctx = rCanvas.getContext("2d")!;
  const rImg = rctx.createImageData(size, size);

  const cwCanvas = document.createElement("canvas");
  cwCanvas.width = size;
  cwCanvas.height = size;
  const cwctx = cwCanvas.getContext("2d")!;
  const cwImg = cwctx.createImageData(size, size);

  const stripes = [
    [130, 145],
    [425, 155],
    [725, 150],
  ];

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const macro = fbmTileable(u, v, 6, 4, 401);
      const aggregate = fbmTileable(u, v, 48, 3, 509);
      const pebble = hash2d(x, y, 613);

      // Rich granular dark tarmac
      const val = 32 + macro * 24 + aggregate * 26 + (pebble > 0.72 ? 22 : (pebble - 0.5) * 14);
      const r = val * 1.03;
      const g = val * 1.0;
      const b = val * 0.94;

      const h = aggregate * 0.55 + pebble * 0.45;
      height[y * size + x] = h;
      cwHeight[y * size + x] = h;

      const idx = (y * size + x) * 4;
      aImg.data[idx] = Math.max(0, Math.min(255, r));
      aImg.data[idx + 1] = Math.max(0, Math.min(255, g));
      aImg.data[idx + 2] = Math.max(0, Math.min(255, b));
      aImg.data[idx + 3] = 255;

      const rough = 185 + (1 - aggregate) * 55;
      rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = Math.min(255, rough);
      rImg.data[idx + 3] = 255;

      // Crosswalk paint layer with realistic chipped asphalt grit peeking through
      let cR = r;
      let cG = g;
      let cB = b;
      const inStripe = stripes.some(([sx, sw]) => x >= sx && x <= sx + sw);
      if (inStripe) {
        const wear = fbmTileable(u, v, 14, 3, 709);
        const paintMask =
          wear * 0.7 + (1 - pebble) * 0.3 > 0.38 ? 0.68 : 0.12;
        cR = r * (1 - paintMask) + 178 * paintMask;
        cG = g * (1 - paintMask) + 171 * paintMask;
        cB = b * (1 - paintMask) + 158 * paintMask;
        cwHeight[y * size + x] = h + paintMask * 0.14;
      }

      cwImg.data[idx] = Math.max(0, Math.min(255, cR));
      cwImg.data[idx + 1] = Math.max(0, Math.min(255, cG));
      cwImg.data[idx + 2] = Math.max(0, Math.min(255, cB));
      cwImg.data[idx + 3] = 255;
    }
  }

  actx.putImageData(aImg, 0, 0);
  rctx.putImageData(rImg, 0, 0);
  cwctx.putImageData(cwImg, 0, 0);

  // Add subtle tar cracks across crosswalk
  cwctx.strokeStyle = "rgba(15, 14, 12, 0.72)";
  cwctx.lineWidth = 2.2;
  for (let c = 0; c < 4; c++) {
    let px = (c * 240 + 90) % size;
    let py = (c * 170) % size;
    cwctx.beginPath();
    cwctx.moveTo(px, py);
    for (let s = 0; s < 22; s++) {
      px += (hash2d(s, c, 811) - 0.35) * 34;
      py += 20 + hash2d(c, s, 823) * 28;
      cwctx.lineTo(px, py);
    }
    cwctx.stroke();
  }

  const asphaltMap = new THREE.CanvasTexture(aCanvas);
  asphaltMap.wrapS = THREE.RepeatWrapping;
  asphaltMap.wrapT = THREE.RepeatWrapping;
  asphaltMap.colorSpace = THREE.SRGBColorSpace;
  asphaltMap.anisotropy = 8;

  const asphaltRoughness = new THREE.CanvasTexture(rCanvas);
  asphaltRoughness.wrapS = THREE.RepeatWrapping;
  asphaltRoughness.wrapT = THREE.RepeatWrapping;

  const crosswalkMap = new THREE.CanvasTexture(cwCanvas);
  crosswalkMap.wrapS = THREE.RepeatWrapping;
  crosswalkMap.wrapT = THREE.RepeatWrapping;
  crosswalkMap.colorSpace = THREE.SRGBColorSpace;
  crosswalkMap.anisotropy = 8;

  return {
    asphaltMap,
    asphaltNormal: heightToNormalTexture(height, size, 4.6),
    asphaltRoughness,
    crosswalkMap,
    crosswalkNormal: heightToNormalTexture(cwHeight, size, 4.8),
  };
}

function buildDappledGobo(): THREE.CanvasTexture {
  const s = 512;
  const canvas = document.createElement("canvas");
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext("2d")!;

  // Deep shadow base so sunlit patches look dramatic like Plain Matter & Opening Soon
  ctx.fillStyle = "#080706";
  ctx.fillRect(0, 0, s, s);

  for (let i = 0; i < 62; i++) {
    const x = s * 0.12 + hash2d(i, 1, 901) * s * 0.76;
    const y = s * 0.12 + hash2d(i, 2, 901) * s * 0.76;
    const rx = 18 + hash2d(i, 3, 901) * 46;
    const ry = 12 + hash2d(i, 4, 901) * 34;
    const rot = hash2d(i, 5, 901) * Math.PI;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, Math.max(rx, ry));
    grad.addColorStop(0, "rgba(255, 244, 218, 0.96)");
    grad.addColorStop(0.55, "rgba(235, 218, 185, 0.58)");
    grad.addColorStop(1, "rgba(10, 9, 7, 0)");
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Leaf silhouette cutouts inside lit pools
  ctx.fillStyle = "rgba(10, 9, 7, 0.85)";
  for (let i = 0; i < 95; i++) {
    const lx = hash2d(i, 6, 955) * s;
    const ly = hash2d(i, 7, 955) * s;
    const r = 8 + hash2d(i, 8, 955) * 18;
    ctx.beginPath();
    ctx.ellipse(lx, ly, r, r * 0.55, hash2d(i, 9, 955) * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildBeamGobo(): THREE.CanvasTexture {
  const s = 512;
  const canvas = document.createElement("canvas");
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#181410";
  ctx.fillRect(0, 0, s, s);

  ctx.save();
  ctx.translate(s / 2, s / 2);
  ctx.rotate(-0.46);
  const grad = ctx.createLinearGradient(0, -145, 0, 145);
  grad.addColorStop(0, "#181410");
  grad.addColorStop(0.14, "#ffe9c7");
  grad.addColorStop(0.86, "#ffdfaf");
  grad.addColorStop(1, "#181410");
  ctx.fillStyle = grad;
  ctx.fillRect(-s, -112, s * 2, 224);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStreetTextureBundle(): StreetTextureBundle {
  const concrete = buildConcrete();
  const road = buildAsphaltAndCrosswalk();

  concrete.map.repeat.set(1.45, 2.5);
  concrete.normal.repeat.set(1.45, 2.5);
  concrete.roughness.repeat.set(1.45, 2.5);

  road.asphaltMap.repeat.set(1.8, 1.8);
  road.asphaltNormal.repeat.set(1.8, 1.8);
  road.asphaltRoughness.repeat.set(1.8, 1.8);

  road.crosswalkMap.repeat.set(1.15, 1.35);
  road.crosswalkNormal.repeat.set(1.15, 1.35);

  return {
    concreteMap: concrete.map,
    concreteNormal: concrete.normal,
    concreteRoughness: concrete.roughness,
    asphaltMap: road.asphaltMap,
    asphaltNormal: road.asphaltNormal,
    asphaltRoughness: road.asphaltRoughness,
    crosswalkMap: road.crosswalkMap,
    crosswalkNormal: road.crosswalkNormal,
    dappledGobo: buildDappledGobo(),
    beamGobo: buildBeamGobo(),
  };
}
