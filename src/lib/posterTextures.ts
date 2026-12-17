import * as THREE from "three";

export interface PosterTextureSet {
  texture: THREE.CanvasTexture;
  previewUrl: string;
}

function addPaperGrain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  alpha = 0.045
) {
  const img = ctx.getImageData(0, 0, w, h);
  const data = img.data;
  let seed = 1337;
  for (let i = 0; i < data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const n = ((seed >>> 24) - 128) * alpha;
    data[i] = Math.max(0, Math.min(255, data[i] + n));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + n));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);
}

function drawMicroQr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number
) {
  const cells = 7;
  const cell = size / cells;
  ctx.fillStyle = "#161614";
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const corner =
        (r < 2 && c < 2) ||
        (r < 2 && c >= cells - 2) ||
        (r >= cells - 2 && c < 2);
      if (corner || (r * 7 + c * 13) % 3 === 0) {
        ctx.fillRect(x + c * cell, y + r * cell, cell * 0.9, cell * 0.9);
      }
    }
  }
}

function drawWeirdlyNerd(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#d5cfc3";
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "#1a1917";
  ctx.font = "500 24px Inter, sans-serif";
  ctx.fillText("Jay Suryawanshi", 76, 86);
  ctx.textAlign = "right";
  ctx.fillText("Jack of All Trades", w - 76, 86);

  ctx.textAlign = "center";
  ctx.font = "400 185px Georgia, 'Times New Roman', serif";
  ctx.fillText("Weirdly", w / 2, 430);
  ctx.fillText("Nerd", w / 2, 585);

  ctx.textAlign = "right";
  ctx.font = "500 21px Inter, sans-serif";
  ctx.fillStyle = "#4b4842";
  ctx.fillText("weirdly-nerd.pages.dev", w - 82, 640);

  // Small 2x2 pixel mark
  ctx.fillStyle = "#1a1917";
  const drawMark = (mx: number, my: number) => {
    ctx.fillRect(mx, my, 10, 10);
    ctx.fillRect(mx + 14, my, 10, 10);
    ctx.fillRect(mx, my + 14, 10, 10);
    ctx.fillRect(mx + 14, my + 14, 6, 6);
  };
  drawMark(76, 622);
  drawMark(76, h - 130);

  ctx.strokeStyle = "rgba(26,25,23,0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(76, 705);
  ctx.lineTo(w - 76, 705);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1f1e1b";
  ctx.font = "400 24px Inter, sans-serif";
  const leftLines = [
    "Mastering the art of building things",
    "Developer · Designer · Technologist",
    "Updated Dec 2026 · Open for 2027",
  ];
  leftLines.forEach((line, i) => ctx.fillText(line, 76, 770 + i * 40));

  const pillars = [
    ["01", "Software & Full-Stack"],
    ["02", "UI/UX & Design Systems"],
    ["03", "Agentic AI & MCP"],
    ["04", "Hardware, CAD & PCB"],
  ];
  pillars.forEach(([num, label], i) => {
    ctx.font = "600 23px Inter, sans-serif";
    ctx.fillText(num, 540, 770 + i * 42);
    ctx.font = "400 23px Inter, sans-serif";
    ctx.fillText(label, 595, 770 + i * 42);
  });

  ctx.textAlign = "right";
  ctx.font = "500 22px Inter, sans-serif";
  ctx.fillStyle = "#3f3d38";
  ctx.fillText("Indore · @weirdly_nerd", w - 76, h - 98);
  addPaperGrain(ctx, w, h, 0.04);
}

function drawSolarch(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#d1cbc0";
  ctx.fillRect(0, 0, w, h);

  const red = "#c9332b";
  ctx.fillStyle = red;
  ctx.textAlign = "center";
  ctx.font = "800 170px Inter, sans-serif";
  ctx.fillText("SOLARCH", w / 2, 195);

  // Console/product block
  ctx.save();
  const px = 80;
  const py = 265;
  const pw = 285;
  const ph = 300;
  const g = ctx.createLinearGradient(px, py, px + pw, py + ph);
  g.addColorStop(0, "#754632");
  g.addColorStop(1, "#2a1912");
  ctx.fillStyle = g;
  ctx.fillRect(px, py, pw, ph);
  ctx.fillStyle = "#d99f7e";
  ctx.beginPath();
  ctx.arc(px + pw * 0.5, py + 145, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#261711";
  ctx.fillRect(px + 55, py + 195, 175, 18);
  ctx.fillRect(px + 80, py + 225, 125, 14);
  ctx.restore();

  ctx.textAlign = "left";
  ctx.fillStyle = red;
  ctx.font = "800 72px Inter, sans-serif";
  ctx.fillText("TYPESCRIPT", 405, 345);
  ctx.fillText("BaaS", 405, 428);

  ctx.font = "700 102px Inter, sans-serif";
  ctx.fillText("40K+", 80, 675);
  ctx.font = "700 66px Inter, sans-serif";
  ctx.fillText("DOWNLOADS", 80, 744);

  ctx.textAlign = "right";
  ctx.font = "800 74px Inter, sans-serif";
  ctx.fillText("CLOUD", w - 78, 650);
  ctx.fillText("CONSOLE", w - 78, 728);

  // Architecture card bottom-left
  const cx = 80;
  const cy = 835;
  const cw = 320;
  const ch = 415;
  const seaGrad = ctx.createLinearGradient(cx, cy, cx, cy + ch);
  seaGrad.addColorStop(0, "#a6c5bc");
  seaGrad.addColorStop(0.5, "#5c9e95");
  seaGrad.addColorStop(1, "#2f5e59");
  ctx.fillStyle = seaGrad;
  ctx.fillRect(cx, cy, cw, ch);
  ctx.fillStyle = "#d9c2a6";
  ctx.fillRect(cx, cy + ch * 0.56, cw, ch * 0.14);
  ctx.fillStyle = "#1f3532";
  ctx.font = "700 32px Inter, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("TS / PG", cx + 28, cy + 72);
  ctx.font = "500 22px Inter, sans-serif";
  ctx.fillText("React · Node", cx + 28, cy + 108);

  ctx.fillStyle = red;
  ctx.textAlign = "right";
  ctx.font = "800 68px Inter, sans-serif";
  ctx.fillText("IIT PITCH", w - 78, 970);
  ctx.fillText("2026", w - 78, 1052);

  ctx.textAlign = "left";
  ctx.font = "600 22px Inter, sans-serif";
  ctx.fillText("BUILT BY JAY SURYAWANSHI", 80, h - 84);
  addPaperGrain(ctx, w, h, 0.045);
}

function drawThryvane(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#4c624d");
  sky.addColorStop(0.46, "#888c6b");
  sky.addColorStop(0.62, "#717552");
  sky.addColorStop(0.66, "#2c3823");
  sky.addColorStop(1, "#1e2a17");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "#f2eed6";
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.485, 13, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#222e1a";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.68);
  ctx.quadraticCurveTo(w * 0.35, h * 0.57, w, h * 0.69);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(130, 148, 96, 0.25)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 650; i++) {
    const gx = (i * 97) % w;
    const gy = h * 0.64 + ((i * 53) % (h * 0.36));
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + ((i % 5) - 2) * 3, gy - 18 - (i % 15));
    ctx.stroke();
  }

  const fx = w * 0.5;
  const fy = h * 0.67;
  ctx.fillStyle = "#26231f";
  ctx.beginPath();
  ctx.arc(fx, fy - 12, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3b352d";
  ctx.fillRect(fx - 26, fy + 8, 52, 82);
  ctx.fillStyle = "#d9d4c6";
  ctx.fillRect(fx - 24, fy + 90, 22, 135);
  ctx.fillRect(fx + 2, fy + 90, 22, 135);

  const red = "#de4835";
  ctx.fillStyle = red;
  ctx.font = "800 54px Inter, sans-serif";
  const drawVert = (
    text: string,
    x: number,
    y: number,
    align: CanvasTextAlign = "left"
  ) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.PI / 2);
    ctx.textAlign = align;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  };

  drawVert("THRYVANE", 880, 95);
  drawVert("DESIGN", 812, 95);
  drawVert("INTELLIGENCE", 744, 95);

  drawVert("W3C DTCG", 650, 500);
  drawVert("TOKEN", 582, 500);
  drawVert("COMPILER", 514, 500);

  drawVert("WCAG", 418, 225);
  drawVert("AUDIT", 350, 225);

  drawVert("SYSTEM", 160, h - 105, "right");

  ctx.save();
  ctx.translate(82, 100);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = "rgba(235,230,215,0.75)";
  ctx.font = "600 18px Inter, sans-serif";
  ctx.fillText("THRYVANE · 19 ARTIFACTS", 0, 0);
  ctx.restore();
  addPaperGrain(ctx, w, h, 0.035);
}

function drawAgenticRuntime(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#9c9a93";
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "#171715";
  ctx.font = "700 112px Inter, sans-serif";
  ctx.fillText("j|s", 80, 175);

  ctx.save();
  ctx.translate(w - 220, h - 140);
  ctx.rotate(-Math.PI / 2);
  ctx.font = "700 56px Inter, sans-serif";
  ctx.fillText("MCP + AI", 0, 0);
  ctx.font = "800 68px Inter, sans-serif";
  ctx.fillText("RUNTIME", 0, 78);
  ctx.restore();

  ctx.save();
  ctx.translate(w * 0.56, h - 130);
  ctx.rotate(-Math.PI / 2);
  ctx.font = "600 28px Inter, sans-serif";
  ctx.fillStyle = "#262523";
  ctx.fillText("EXECUTION TRACES · EVALS", 0, 0);
  ctx.restore();
  addPaperGrain(ctx, w, h, 0.045);
}

function drawJackOfThings(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#cfcbc1";
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "#151513";
  ctx.font = "700 64px Inter, sans-serif";
  ctx.fillText("Jack of", 56, 126);
  ctx.fillText("Things.", 56, 196);

  drawMicroQr(ctx, w - 165, 64, 105);

  ctx.save();
  ctx.translate(w - 56, h - 130);
  ctx.rotate(Math.PI);
  ctx.fillStyle = "#151513";
  ctx.font = "700 64px Inter, sans-serif";
  ctx.fillText("Jack of", 0, 0);
  ctx.fillText("Things.", 0, 70);
  ctx.restore();

  drawMicroQr(ctx, 56, h - 170, 105);
  ctx.fillStyle = "#4d4a44";
  ctx.font = "600 22px Inter, sans-serif";
  ctx.fillText("CAD · PCB · DIY BOT", 56, h / 2 + 8);
  addPaperGrain(ctx, w, h, 0.045);
}

function drawHackathons(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#d6cdbd";
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "#26231e";
  ctx.font = "600 22px Inter, sans-serif";
  ctx.fillText("Rapid Prototyping", 76, 86);
  ctx.fillText("IIT E-Summit · Investor Pitch", 76, 114);
  ctx.fillText("2025 — 2026", 76, 142);

  ctx.fillStyle = "#df3c23";
  ctx.beginPath();
  ctx.arc(w * 0.61, 415, 255, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#171412";
  ctx.beginPath();
  ctx.arc(w * 0.56, 250, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w * 0.56, 275);
  ctx.quadraticCurveTo(w * 0.64, 380, w * 0.69, 550);
  ctx.lineTo(w * 0.51, 565);
  ctx.quadraticCurveTo(w * 0.53, 410, w * 0.56, 275);
  ctx.fill();

  ctx.lineWidth = 22;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#171412";
  ctx.beginPath();
  ctx.moveTo(w * 0.34, 355);
  ctx.quadraticCurveTo(w * 0.52, 315, w * 0.84, 240);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(w * 0.58, 535);
  ctx.lineTo(w * 0.51, 695);
  ctx.moveTo(w * 0.63, 535);
  ctx.lineTo(w * 0.67, 685);
  ctx.stroke();

  ctx.fillStyle = "#191715";
  ctx.font = "800 112px Inter, sans-serif";
  ctx.fillText("14+", 74, 875);
  ctx.font = "800 72px Inter, sans-serif";
  ctx.fillText("Hackathons", 74, 965);

  ctx.font = "500 21px Inter, sans-serif";
  const rows = [
    ["Sprint 01", "Solarch Pitch"],
    ["Sprint 02", "IIT E-Summit"],
    ["Sprint 03", "Agentic Runtime"],
    ["Sprint 04", "Cloudflare Edge"],
    ["Sprint 05", "Zero-to-One"],
  ];
  rows.forEach(([d, name], i) => {
    const ry = 855 + i * 44;
    ctx.strokeStyle = "rgba(25,23,21,0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(510, ry - 26);
    ctx.lineTo(w - 76, ry - 26);
    ctx.stroke();
    ctx.fillStyle = "#191715";
    ctx.fillText(d, 515, ry);
    ctx.fillText(name, 635, ry);
  });

  ctx.fillStyle = "#3a3630";
  ctx.font = "500 20px Inter, sans-serif";
  ctx.fillText("JAY SURYAWANSHI · BUILD UNDER PRESSURE", 76, h - 78);
  addPaperGrain(ctx, w, h, 0.045);
}

function drawPaperCutMotion(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#d2c7b8";
  ctx.fillRect(0, 0, w, h);

  const bx = 76;
  const by = 82;
  const bw = w - 152;
  const bh = 860;
  const grad = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
  grad.addColorStop(0, "#311a5c");
  grad.addColorStop(0.55, "#b33a8a");
  grad.addColorStop(1, "#e892a9");
  ctx.fillStyle = grad;
  ctx.fillRect(bx, by, bw, bh);

  ctx.fillStyle = "#f2b8bc";
  ctx.beginPath();
  ctx.ellipse(w * 0.48, 430, 190, 235, -0.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#2d1655";
  ctx.beginPath();
  ctx.ellipse(w * 0.42, 345, 165, 130, -0.25, Math.PI * 0.85, Math.PI * 2.15);
  ctx.fill();

  ctx.fillStyle = "rgba(49, 26, 92, 0.45)";
  for (let y = by + 120; y < by + bh - 80; y += 16) {
    const lineW = 140 + ((y * 37) % 240);
    ctx.fillRect(bx + 120, y, lineW, 6);
  }

  ctx.fillStyle = "#2b9c95";
  ctx.font = "800 132px Inter, sans-serif";
  ctx.fillText("PAPER", 74, 1105);
  ctx.fillText("CRAFT", 74, 1235);

  ctx.fillStyle = "#d9277f";
  ctx.beginPath();
  ctx.arc(w - 195, 1150, 118, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#2b2824";
  ctx.font = "600 22px Inter, sans-serif";
  ctx.fillText("THREE.JS + GSAP", 560, 1005);
  ctx.fillText("TORN-PAPER MOTION", 560, 1038);
  addPaperGrain(ctx, w, h, 0.05);
}

function drawCybersecurity(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#191816";
  ctx.fillRect(0, 0, w, h);

  const px = 82;
  const py = 78;
  const pw = w - 164;
  const ph = 520;
  const bg = ctx.createLinearGradient(px, py, px + pw, py + ph);
  bg.addColorStop(0, "#1d1b18");
  bg.addColorStop(0.6, "#363129");
  bg.addColorStop(1, "#141311");
  ctx.fillStyle = bg;
  ctx.fillRect(px, py, pw, ph);

  const nodes = [
    [290, 210, 75, "rgba(255,244,214,0.62)"],
    [420, 190, 95, "rgba(255,236,196,0.5)"],
    [590, 250, 80, "rgba(255,236,196,0.45)"],
    [710, 320, 65, "rgba(255,220,170,0.38)"],
    [350, 390, 110, "rgba(255,235,200,0.35)"],
    [600, 420, 85, "rgba(255,235,200,0.3)"],
  ] as const;
  nodes.forEach(([lx, ly, r, col]) => {
    const rad = ctx.createRadialGradient(lx, ly, 4, lx, ly, r);
    rad.addColorStop(0, col);
    rad.addColorStop(1, "rgba(255,235,200,0)");
    ctx.fillStyle = rad;
    ctx.beginPath();
    ctx.arc(lx, ly, r, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "#ebe6dc";
  ctx.font = "italic 400 116px Georgia, 'Times New Roman', serif";
  ctx.fillText("Cybersecurity", 82, 748);

  ctx.fillStyle = "rgba(242,238,229,0.68)";
  ctx.font = "400 22px Inter, sans-serif";
  ctx.fillText("B.Tech Cybersecurity · IPS Academy Tech Club Core · MERN", 82, 815);

  ctx.strokeStyle = "rgba(242,238,229,0.28)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(82, 855);
  ctx.lineTo(w - 82, 855);
  ctx.stroke();

  const stack = [
    ["2020", "HTML · CSS · JS", "2024", "MERN Architecture"],
    ["2021", "Python · Pygame", "2025", "IPS Tech Club"],
    ["2022", "UI/UX Systems", "2025", "Edge & Workers"],
    ["2023", "Fiverr Product", "2026", "AppSec Hardening"],
  ];
  stack.forEach(([d1, t1, d2, t2], i) => {
    const ry = 920 + i * 52;
    ctx.fillStyle = "#cfc9bc";
    ctx.font = "600 22px Inter, sans-serif";
    ctx.fillText(d1, 82, ry);
    ctx.fillText(d2, 540, ry);
    ctx.font = "400 22px Inter, sans-serif";
    ctx.fillText(t1, 165, ry);
    ctx.fillText(t2, 622, ry);
  });

  ctx.fillStyle = "rgba(242,238,229,0.5)";
  ctx.font = "500 20px Inter, sans-serif";
  ctx.fillText("IPS Academy · Full-Stack Systems", 82, h - 82);
  addPaperGrain(ctx, w, h, 0.03);
}

function drawApparelBrand(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#753314");
  bg.addColorStop(0.35, "#d86426");
  bg.addColorStop(0.7, "#b64a19");
  bg.addColorStop(1, "#2a170e");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "rgba(24, 15, 11, 0.72)";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w * 0.72, 0);
  ctx.lineTo(0, h * 0.56);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#f2ebdc";
  ctx.font = "600 24px Inter, sans-serif";
  ctx.fillText("Clothing Brand", 78, 88);
  ctx.textAlign = "right";
  ctx.fillText("Co-Founded · 2025", w - 78, 88);
  ctx.textAlign = "left";

  ctx.strokeStyle = "rgba(242,235,220,0.65)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(78, 118, 250, 42, 21);
  ctx.stroke();
  ctx.font = "500 20px Inter, sans-serif";
  ctx.fillText("Packaging & Identity", 98, 146);

  // Silhouette
  ctx.fillStyle = "#19120e";
  ctx.beginPath();
  ctx.arc(w * 0.58, 675, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w * 0.55, 705);
  ctx.lineTo(w * 0.63, 718);
  ctx.lineTo(w * 0.6, 885);
  ctx.lineTo(w * 0.52, 875);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 34;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#19120e";
  ctx.beginPath();
  ctx.moveTo(w * 0.56, 875);
  ctx.lineTo(w * 0.68, 1020);
  ctx.lineTo(w * 0.72, 1125);
  ctx.moveTo(w * 0.55, 875);
  ctx.lineTo(w * 0.44, 1030);
  ctx.lineTo(w * 0.36, 1140);
  ctx.stroke();

  ctx.fillStyle = "#f2ebdc";
  ctx.font = "600 24px Inter, sans-serif";
  ctx.fillText("Built from scratch with my brother · Ops & Growth", 78, 1038);

  ctx.fillStyle = "#dfd7c4";
  ctx.font = "800 325px Inter, sans-serif";
  ctx.fillText("10L+", 54, h - 85);
  addPaperGrain(ctx, w, h, 0.035);
}

function drawJackOfHearts(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#ccc3b4";
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "#26231f";
  ctx.font = "600 22px Inter, sans-serif";
  ctx.fillText("Jack of Hearts", 118, 86);

  const fx = 112;
  const fy = 128;
  const fw = w - 224;
  const fh = 760;
  ctx.fillStyle = "#1e1c19";
  ctx.fillRect(fx, fy, fw, fh);

  const drape = ctx.createRadialGradient(
    fx + fw * 0.55,
    fy + fh * 0.36,
    40,
    fx + fw * 0.5,
    fy + fh * 0.5,
    fw * 0.6
  );
  drape.addColorStop(0, "#f4ede2");
  drape.addColorStop(0.55, "#b7ab9a");
  drape.addColorStop(1, "#3a352f");
  ctx.fillStyle = drape;
  ctx.beginPath();
  ctx.moveTo(fx + fw * 0.18, fy + fh * 0.85);
  ctx.bezierCurveTo(
    fx + fw * 0.25,
    fy + fh * 0.45,
    fx + fw * 0.48,
    fy + fh * 0.1,
    fx + fw * 0.72,
    fy + fh * 0.16
  );
  ctx.bezierCurveTo(
    fx + fw * 0.92,
    fy + fh * 0.22,
    fx + fw * 0.88,
    fy + fh * 0.52,
    fx + fw * 0.58,
    fy + fh * 0.58
  );
  ctx.bezierCurveTo(
    fx + fw * 0.42,
    fy + fh * 0.62,
    fx + fw * 0.48,
    fy + fh * 0.86,
    fx + fw * 0.18,
    fy + fh * 0.85
  );
  ctx.fill();

  ctx.fillStyle = "#26231f";
  ctx.beginPath();
  ctx.ellipse(fx + fw * 0.47, fy + fh * 0.42, 105, 130, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8dfd0";
  ctx.beginPath();
  ctx.ellipse(fx + fw * 0.43, fy + fh * 0.4, 72, 102, 0.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#1d1b18";
  ctx.textAlign = "center";
  ctx.font = "italic 400 108px Georgia, 'Times New Roman', serif";
  ctx.fillText("Jack of Hearts", w / 2, 1045);

  ctx.font = "400 22px Inter, sans-serif";
  ctx.fillStyle = "#4d4841";
  ctx.fillText("Cardistry · 9+ Rubik's Cubes · Patterns", w / 2, 1108);

  ctx.textAlign = "left";
  ctx.font = "500 20px Inter, sans-serif";
  ctx.fillText("Jay Suryawanshi", 112, h - 92);
  ctx.textAlign = "right";
  ctx.fillText("Because why stick to one?", w - 112, h - 92);
  addPaperGrain(ctx, w, h, 0.04);
}

const DRAWERS: Record<
  string,
  (ctx: CanvasRenderingContext2D, w: number, h: number) => void
> = {
  "weirdly-nerd": drawWeirdlyNerd,
  solarch: drawSolarch,
  thryvane: drawThryvane,
  "agentic-runtime": drawAgenticRuntime,
  "jack-of-things": drawJackOfThings,
  hackathons: drawHackathons,
  "paper-cut-motion": drawPaperCutMotion,
  cybersecurity: drawCybersecurity,
  "atelier-apparel": drawApparelBrand,
  "jack-of-hearts": drawJackOfHearts,
};

export function createPosterTextureSet(id: string): PosterTextureSet {
  const isSquare = id === "jack-of-things";
  const w = isSquare ? 768 : 1024;
  const h = isSquare ? 768 : 1448;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  const drawer = DRAWERS[id] ?? drawWeirdlyNerd;
  drawer(ctx, w, h);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;

  return {
    texture,
    previewUrl: canvas.toDataURL("image/jpeg", 0.9),
  };
}

export function createPosterBackTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#b0aa9e";
  ctx.fillRect(0, 0, 256, 256);
  addPaperGrain(ctx, 256, 256, 0.05);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
