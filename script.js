const startBtn = document.getElementById("startBtn");
const statusText = document.getElementById("status");
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const pathPoints = [
  { x: 0, y: 80 },
  { x: 200, y: 80 },
  { x: 200, y: 260 },
  { x: 440, y: 260 },
  { x: 440, y: 120 },
  { x: 640, y: 120 }
];

const towerSpots = [
  { x: 120, y: 150 },
  { x: 280, y: 180 },
  { x: 360, y: 180 },
  { x: 520, y: 200 }
];

function drawBackground() {
  ctx.fillStyle = "#2e7d32";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawLevel1Map() {
  drawBackground();

  // Winding enemy path
  ctx.strokeStyle = "#c2a878";
  ctx.lineWidth = 44;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(pathPoints[0].x, pathPoints[0].y);
  for (let i = 1; i < pathPoints.length; i++) {
    ctx.lineTo(pathPoints[i].x, pathPoints[i].y);
  }
  ctx.stroke();

  // Start point
  ctx.fillStyle = "#4caf50";
  ctx.beginPath();
  ctx.arc(pathPoints[0].x + 20, pathPoints[0].y, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = "bold 11px Arial";
  ctx.textAlign = "center";
  ctx.fillText("START", pathPoints[0].x + 22, pathPoints[0].y + 4);

  // End point
  const end = pathPoints[pathPoints.length - 1];
  ctx.fillStyle = "#d32f2f";
  ctx.beginPath();
  ctx.arc(end.x - 20, end.y, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.fillText("END", end.x - 20, end.y + 4);

  // Empty tower placement spots
  for (const spot of towerSpots) {
    ctx.fillStyle = "#81c784";
    ctx.strokeStyle = "#1b5e20";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

drawBackground();

startBtn.addEventListener("click", () => {
  statusText.textContent = "Level 1 started";
  drawLevel1Map();
});
