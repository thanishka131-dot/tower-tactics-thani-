const startBtn = document.getElementById("startBtn");
const nextLevelBtn = document.getElementById("nextLevelBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resumeBtn = document.getElementById("resumeBtn");
const restartBtn = document.getElementById("restartBtn");
const statusText = document.getElementById("status");
const levelLabel = document.getElementById("level-label");
const livesLabel = document.getElementById("lives-label");
const coinsLabel = document.getElementById("coins-label");
const scoreLabel = document.getElementById("score-label");
const waveLabel = document.getElementById("wave-label");
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const level1PathPoints = [
  { x: 0, y: 80 },
  { x: 200, y: 80 },
  { x: 200, y: 260 },
  { x: 440, y: 260 },
  { x: 440, y: 120 },
  { x: 640, y: 120 }
];

const level1TowerSpots = [
  { x: 120, y: 150, hasTower: false, cooldown: 0, level: 1 },
  { x: 280, y: 180, hasTower: false, cooldown: 0, level: 1 },
  { x: 360, y: 180, hasTower: false, cooldown: 0, level: 1 },
  { x: 520, y: 200, hasTower: false, cooldown: 0, level: 1 }
];

let pathPoints = level1PathPoints;
let towerSpots = level1TowerSpots;

const level2PathPoints = [
  { x: 0, y: 280 },
  { x: 160, y: 280 },
  { x: 160, y: 80 },
  { x: 360, y: 80 },
  { x: 360, y: 260 },
  { x: 520, y: 260 },
  { x: 520, y: 120 },
  { x: 640, y: 120 }
];

const level2TowerSpots = [
  { x: 80, y: 200, hasTower: false, cooldown: 0 },
  { x: 260, y: 160, hasTower: false, cooldown: 0 },
  { x: 440, y: 180, hasTower: false, cooldown: 0 },
  { x: 440, y: 310, hasTower: false, cooldown: 0 },
  { x: 580, y: 200, hasTower: false, cooldown: 0 }
];

let currentLevel = 1;

let gameStarted = false;
let isPaused = false;
let gameOver = false;
let levelCompleted = false;
let lives = 10;
let coins = 40;
let score = 0;
const waveCounts = [3, 5, 7];
const level2WaveCounts = [4, 6, 8];
let currentWave = 0;
let enemiesToSpawn = 0;
let enemies = [];
let projectiles = [];
let selectedTower = null;
let spawnTimer = null;
let animationId = null;
const enemySpeed = 1.5;
const level2EnemySpeed = 2.1;
const enemyMaxHealth = 3;
const enemyReward = 10;
const enemyScore = 100;
const towerRange = 130;
const towerFireRate = 40; // frames
const towerDamage = 1;
const towerCost = 20;
const towerUpgradeCost = 30;
const projectileSpeed = 6;

function drawBackground() {
  ctx.fillStyle = currentLevel === 2 ? "#33691e" : "#2e7d32";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawLevel1Map() {
  drawLevel1Map();

  // Winding enemy path
  ctx.strokeStyle = currentLevel === 2 ? "#a1887f" : "#c2a878";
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

  // Empty tower placement spots and placed basic towers
  if (selectedTower && selectedTower.hasTower) {
    ctx.save();
    ctx.fillStyle = "rgba(144, 202, 249, 0.2)";
    ctx.strokeStyle = "rgba(144, 202, 249, 0.7)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(selectedTower.x, selectedTower.y, towerRange, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  for (const spot of towerSpots) {
    ctx.fillStyle = "#81c784";
    ctx.strokeStyle = "#1b5e20";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (spot.hasTower) {
      drawBasicTower(spot.x, spot.y, spot.level || 1);
    }
  }
}

function drawBasicTower(x, y, level = 1) {
  // Base
  ctx.fillStyle = "#455a64";
  ctx.fillRect(x - 12, y - 12, 24, 24);
  // Top turret
  ctx.fillStyle = "#90caf9";
  ctx.beginPath();
  ctx.arc(x, y, 8, 0, Math.PI * 2);
  ctx.fill();
  // Upgrade level label
  ctx.fillStyle = "#fff";
  ctx.font = "bold 10px Arial";
  ctx.textAlign = "center";
  ctx.fillText(`Lv${level}`, x, y + 22);
}

function drawEnemies() {
  for (const enemy of enemies) {
    ctx.fillStyle = "#e53935";
    ctx.beginPath();
    ctx.arc(enemy.x, enemy.y, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#b71c1c";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Health bar above enemy
    const barWidth = 24;
    const barHeight = 4;
    const barX = enemy.x - barWidth / 2;
    const barY = enemy.y - 18;
    const healthRatio = Math.max(0, enemy.health / enemy.maxHealth);

    ctx.fillStyle = "#333";
    ctx.fillRect(barX, barY, barWidth, barHeight);
    ctx.fillStyle = "#4caf50";
    ctx.fillRect(barX, barY, barWidth * healthRatio, barHeight);
  }
}

function spawnEnemy() {
  enemies.push({
    x: pathPoints[0].x,
    y: pathPoints[0].y,
    pathIndex: 1,
    health: enemyMaxHealth,
    maxHealth: enemyMaxHealth
  });
}

function updateEnemies() {
  const speed = currentLevel === 2 ? level2EnemySpeed : enemySpeed;
  for (let i = enemies.length - 1; i >= 0; i--) {
    const enemy = enemies[i];
    const target = pathPoints[enemy.pathIndex];
    const dx = target.x - enemy.x;
    const dy = target.y - enemy.y;
    const dist = Math.hypot(dx, dy);

    if (dist <= speed) {
      enemy.x = target.x;
      enemy.y = target.y;
      enemy.pathIndex++;
      if (enemy.pathIndex >= pathPoints.length) {
        enemies.splice(i, 1);
        lives = Math.max(0, lives - 1);
        livesLabel.textContent = `Lives: ${lives}`;
        if (lives === 0) {
          gameOver = true;
          gameStarted = false;
          clearInterval(spawnTimer);
          spawnTimer = null;
          cancelAnimationFrame(animationId);
          statusText.textContent = "Game Over";
          restartBtn.style.display = "inline-block";
          return;
        }
      }
    } else {
      enemy.x += (dx / dist) * speed;
      enemy.y += (dy / dist) * speed;
    }
  }
}

function updateTowers() {
  for (const spot of towerSpots) {
    if (!spot.hasTower) continue;
    if (spot.cooldown > 0) {
      spot.cooldown--;
      continue;
    }

    const target = enemies.find(
      (enemy) => Math.hypot(enemy.x - spot.x, enemy.y - spot.y) <= towerRange
    );
    if (target) {
      const damage = towerDamage + ((spot.level || 1) - 1);
      projectiles.push({
        x: spot.x,
        y: spot.y,
        target,
        damage
      });
      spot.cooldown = towerFireRate;
    }
  }
}

function updateProjectiles() {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    if (!enemies.includes(p.target)) {
      projectiles.splice(i, 1);
      continue;
    }
    const dx = p.target.x - p.x;
    const dy = p.target.y - p.y;
    const dist = Math.hypot(dx, dy);

    if (dist <= projectileSpeed) {
      p.target.health -= p.damage ?? towerDamage;
      if (p.target.health <= 0) {
        const idx = enemies.indexOf(p.target);
        if (idx !== -1) {
          enemies.splice(idx, 1);
          coins += enemyReward;
          coinsLabel.textContent = `Coins: ${coins}`;
          score += enemyScore;
          scoreLabel.textContent = `Score: ${score}`;
        }
      }
      projectiles.splice(i, 1);
    } else {
      p.x += (dx / dist) * projectileSpeed;
      p.y += (dy / dist) * projectileSpeed;
    }
  }
}

function drawProjectiles() {
  ctx.fillStyle = "#ffeb3b";
  for (const p of projectiles) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function startWave(waveIndex) {
  const activeWaveCounts = currentLevel === 2 ? level2WaveCounts : waveCounts;
  currentWave = waveIndex;
  enemiesToSpawn = activeWaveCounts[currentWave];
  waveLabel.textContent = `Wave: ${currentWave + 1} / ${activeWaveCounts.length}`;
  statusText.textContent = `Level ${currentLevel} - Wave ${currentWave + 1}`;

  if (spawnTimer) {
    clearInterval(spawnTimer);
    spawnTimer = null;
  }

  spawnEnemy();
  enemiesToSpawn--;

  if (enemiesToSpawn > 0) {
    spawnTimer = setInterval(() => {
      if (!gameStarted || gameOver) {
        clearInterval(spawnTimer);
        spawnTimer = null;
        return;
      }
      if (isPaused) return;
      spawnEnemy();
      enemiesToSpawn--;
      if (enemiesToSpawn <= 0) {
        clearInterval(spawnTimer);
        spawnTimer = null;
      }
    }, 1500);
  }
}

function checkWaveComplete() {
  if (!gameStarted || gameOver || levelCompleted) return;
  const activeWaveCounts = currentLevel === 2 ? level2WaveCounts : waveCounts;
  if (enemiesToSpawn === 0 && enemies.length === 0) {
    if (currentWave + 1 < activeWaveCounts.length) {
      startWave(currentWave + 1);
    } else if (lives > 0) {
      levelCompleted = true;
      gameStarted = false;
      if (spawnTimer) {
        clearInterval(spawnTimer);
        spawnTimer = null;
      }
      cancelAnimationFrame(animationId);
      if (currentLevel === 1) {
        statusText.textContent = "Level 1 Completed";
        nextLevelBtn.style.display = "inline-block";
      } else {
        statusText.textContent = `You Win! Final Score: ${score} | Lives Remaining: ${lives}`;
        restartBtn.style.display = "inline-block";
      }
    }
  }
}

function gameLoop() {
  if (!gameStarted || gameOver || levelCompleted || isPaused) return;
  updateEnemies();
  if (gameOver) return;
  updateTowers();
  updateProjectiles();
  checkWaveComplete();
  drawLevel1Map();
  drawEnemies();
  drawProjectiles();
  animationId = requestAnimationFrame(gameLoop);
}

drawLevel1Map();

startBtn.addEventListener("click", () => {
  if (!gameStarted && !gameOver && !levelCompleted) {
    gameStarted = true;
    startWave(0);
    gameLoop();
  }
});

nextLevelBtn.addEventListener("click", () => {
  if (currentLevel !== 1 || !levelCompleted) return;
  currentLevel = 2;
  pathPoints = level2PathPoints;
  towerSpots = level2TowerSpots;
  enemies = [];
  projectiles = [];
  selectedTower = null;
  currentWave = 0;
  enemiesToSpawn = 0;
  levelCompleted = false;
  gameStarted = false;
  isPaused = false;
  gameOver = false;
  nextLevelBtn.style.display = "none";
  levelLabel.textContent = "Level 2";
  waveLabel.textContent = `Wave: 1 / ${level2WaveCounts.length}`;
  statusText.textContent = "Level 2 ready";
  drawLevel1Map();
});

pauseBtn.addEventListener("click", () => {
  if (!gameStarted || gameOver || levelCompleted || isPaused) return;
  isPaused = true;
  cancelAnimationFrame(animationId);
  statusText.textContent = "Paused";
});

resumeBtn.addEventListener("click", () => {
  if (!gameStarted || gameOver || levelCompleted || !isPaused) return;
  isPaused = false;
  statusText.textContent = `Level ${currentLevel} - Wave ${currentWave + 1}`;
  gameLoop();
});

restartBtn.addEventListener("click", () => {
  if (spawnTimer) {
    clearInterval(spawnTimer);
    spawnTimer = null;
  }
  cancelAnimationFrame(animationId);

  for (const spot of [...level1TowerSpots, ...level2TowerSpots]) {
    spot.hasTower = false;
    spot.cooldown = 0;
    spot.level = 1;
  }

  currentLevel = 1;
  pathPoints = level1PathPoints;
  towerSpots = level1TowerSpots;
  enemies = [];
  projectiles = [];
  selectedTower = null;
  currentWave = 0;
  enemiesToSpawn = 0;
  lives = 10;
  coins = 40;
  score = 0;
  gameStarted = false;
  isPaused = false;
  gameOver = false;
  levelCompleted = false;

  restartBtn.style.display = "none";
  nextLevelBtn.style.display = "none";
  levelLabel.textContent = "Level 1";
  waveLabel.textContent = `Wave: 1 / ${waveCounts.length}`;
  livesLabel.textContent = `Lives: ${lives}`;
  coinsLabel.textContent = `Coins: ${coins}`;
  scoreLabel.textContent = `Score: ${score}`;
  statusText.textContent = "";
  drawLevel1Map();
});

canvas.addEventListener("click", (event) => {
  if (!gameStarted || gameOver || levelCompleted) return;

  const rect = canvas.getBoundingClientRect();
  const mouseX = event.clientX - rect.left;
  const mouseY = event.clientY - rect.top;

  let clickedSpot = false;
  for (const spot of towerSpots) {
    const dist = Math.hypot(mouseX - spot.x, mouseY - spot.y);
    if (dist <= 20) {
      clickedSpot = true;
      if (!spot.hasTower) {
        if (coins < towerCost) {
          statusText.textContent = "Not enough coins";
          break;
        }
        coins -= towerCost;
        coinsLabel.textContent = `Coins: ${coins}`;
        spot.hasTower = true;
        spot.level = 1;
        selectedTower = spot;
        statusText.textContent = `Level ${currentLevel} started`;
        drawLevel1Map();
        break;
      } else {
        selectedTower = spot;
        if (coins < towerUpgradeCost) {
          statusText.textContent = "Not enough coins";
          drawLevel1Map();
          break;
        }
        coins -= towerUpgradeCost;
        coinsLabel.textContent = `Coins: ${coins}`;
        spot.level = (spot.level || 1) + 1;
        statusText.textContent = `Tower upgraded to Lv${spot.level}`;
        drawLevel1Map();
        break;
      }
    }
  }
  if (!clickedSpot && selectedTower) {
    selectedTower = null;
    drawLevel1Map();
  }
});
