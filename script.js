const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const intro = document.getElementById("intro");
const text = document.getElementById("text");

const baseX = canvas.width * 0.62;
const baseY = canvas.height * 0.72;

let stage = "intro";
let seedSize = 2;
let trunkHeight = 0;
let leaves = [];
let petals = [];

/* Intro */
intro.onclick = () => {
  intro.style.display = "none";
  stage = "seed";
  animate();
};

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawBase();

  if (stage === "seed") {
    drawSeed();
    seedSize += 0.05;
    if (seedSize > 6) stage = "trunk";
  }

  if (stage === "trunk") {
    drawTrunk();
    trunkHeight += 1.5;
    if (trunkHeight >= 240) stage = "leaves";
  }

  if (stage === "leaves" || stage === "petals") {
    drawTrunk();
    growLeaves();
  }

  updatePetals();
  requestAnimationFrame(animate);
}

/* Base */
function drawBase() {
  ctx.fillStyle = "#5a2e1a";
  ctx.fillRect(baseX - 32, baseY, 64, 14);
}

/* Semilla */
function drawSeed() {
  ctx.fillStyle = "#6b3b2a";
  ctx.beginPath();
  ctx.arc(baseX, baseY - 2, seedSize, 0, Math.PI * 2);
  ctx.fill();
}

/* Tronco */
function drawTrunk() {
  ctx.fillStyle = "#6b3b2a";
  ctx.fillRect(baseX - 7, baseY - trunkHeight, 14, trunkHeight);
}

/* Forma corazón */
function insideHeart(x, y) {
  const cy = baseY - trunkHeight - 130;
  const nx = (x - baseX) / 140;
  const ny = (y - cy) / 140;

  return (
    Math.pow(nx * nx + ny * ny - 1, 3) -
    nx * nx * ny * ny * ny
  ) <= 0;
}

/* Hojas */
function growLeaves() {
  if (leaves.length < 900) {
    for (let i = 0; i < 4; i++) addLeaf();
  }

  leaves.forEach(l => {
    if (l.scale < 1) l.scale += 0.02;
    drawLeaf(l.x, l.y, l.scale);
  });

  if (leaves.length >= 900 && stage !== "petals") {
    stage = "petals";
    text.style.opacity = 1;
    startPetals();
  }
}

function addLeaf() {
  let x, y;
  do {
    x = baseX + (Math.random() - 0.5) * 320;
    y = baseY - trunkHeight - Math.random() * 300;
  } while (!insideHeart(x, y));

  leaves.push({ x, y, scale: 0 });
}

function drawLeaf(x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * 0.6, scale * 0.6);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-10, -10, -22, 6, 0, 24);
  ctx.bezierCurveTo(22, 6, 10, -10, 0, 0);
  ctx.fillStyle = "rgb(200,40,60)";
  ctx.fill();
  ctx.restore();
}

/* Pétalos */
function startPetals() {
  setInterval(() => {
    const l = leaves[Math.floor(Math.random() * leaves.length)];
    petals.push({
      x: l.x,
      y: l.y,
      vy: 0.8 + Math.random(),
      vx: (Math.random() - 0.5) * 0.6,
      r: Math.random() * Math.PI,
      rs: (Math.random() - 0.5) * 0.03,
      s: 0.4 + Math.random() * 0.4,
      a: 0.9
    });
  }, 200);
}

function updatePetals() {
  petals.forEach(p => {
    p.y += p.vy;
    p.x += p.vx;
    p.r += p.rs;
    p.a -= 0.003;

    ctx.save();
    ctx.globalAlpha = p.a;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.r);
    drawLeaf(0, 0, p.s);
    ctx.restore();
  });

  petals = petals.filter(p => p.y < canvas.height && p.a > 0);
}

/* Contador */
const startDate = new Date("2024-01-15T00:00:00");

setInterval(() => {
  if (stage !== "petals") return;

  const diff = new Date() - startDate;
  const d = Math.floor(diff / 86400000);
  const h = Math.floor(diff / 3600000) % 24;
  const m = Math.floor(diff / 60000) % 60;
  const s = Math.floor(diff / 1000) % 60;

  document.getElementById("time").innerText =
    `${d} días ${h} horas ${m} minutos ${s} segundos`;
}, 1000);