const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game state
let gameRunning = true;
let startTime = Date.now();
let elapsedTime = 0;

// Player (Survivor)
const player = {
    x: 100,
    y: 300,
    width: 32,
    height: 32,
    speed: 4,
    color: '#2ECC71' // Green survivor
};

// Killer
const killer = {
    x: 700,
    y: 300,
    width: 32,
    height: 32,
    speed: 2.5,
    color: '#E74C3C' // Red killer
};

// Obstacles
const obstacles = [
    { x: 200, y: 150, width: 100, height: 20 },
    { x: 400, y: 250, width: 20, height: 150 },
    { x: 300, y: 450, width: 150, height: 20 },
    { x: 550, y: 100, width: 20, height: 200 },
    { x: 150, y: 500, width: 200, height: 20 }
];

// Input handling
const keys = {};
window.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
});
window.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
});

// Draw pixel art survivor
function drawSurvivor(x, y) {
    // Body
    ctx.fillStyle = '#2ECC71';
    ctx.fillRect(x + 12, y + 8, 8, 16);

    // Head
    ctx.fillStyle = '#F39C12';
    ctx.fillRect(x + 12, y + 4, 8, 8);

    // Arms
    ctx.fillStyle = '#2ECC71';
    ctx.fillRect(x + 8, y + 10, 4, 8);
    ctx.fillRect(x + 20, y + 10, 4, 8);

    // Legs
    ctx.fillStyle = '#3498DB';
    ctx.fillRect(x + 12, y + 24, 3, 8);
    ctx.fillRect(x + 17, y + 24, 3, 8);

    // Eyes
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 14, y + 6, 2, 2);
    ctx.fillRect(x + 18, y + 6, 2, 2);
}

// Draw pixel art killer
function drawKiller(x, y) {
    // Body
    ctx.fillStyle = '#E74C3C';
    ctx.fillRect(x + 12, y + 8, 8, 16);

    // Head (mask)
    ctx.fillStyle = '#95A5A6';
    ctx.fillRect(x + 12, y + 4, 8, 8);

    // Arms
    ctx.fillStyle = '#E74C3C';
    ctx.fillRect(x + 8, y + 10, 4, 8);
    ctx.fillRect(x + 20, y + 10, 4, 8);

    // Legs
    ctx.fillStyle = '#34495E';
    ctx.fillRect(x + 12, y + 24, 3, 8);
    ctx.fillRect(x + 17, y + 24, 3, 8);

    // Weapon (knife)
    ctx.fillStyle = '#BDC3C7';
    ctx.fillRect(x + 24, y + 12, 6, 2);
    ctx.fillStyle = '#7F8C8D';
    ctx.fillRect(x + 22, y + 12, 2, 2);

    // Eyes (red glowing)
    ctx.fillStyle = '#E74C3C';
    ctx.fillRect(x + 14, y + 6, 2, 2);
    ctx.fillRect(x + 18, y + 6, 2, 2);
}

// Check collision between two rectangles
function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// Check if position collides with obstacles
function wouldCollide(x, y, width, height) {
    const testRect = { x, y, width, height };
    for (let obstacle of obstacles) {
        if (checkCollision(testRect, obstacle)) {
            return true;
        }
    }
    // Check canvas boundaries
    if (x < 0 || x + width > canvas.width || y < 0 || y + height > canvas.height) {
        return true;
    }
    return false;
}

// Update player position
function updatePlayer() {
    let newX = player.x;
    let newY = player.y;

    if (keys['w'] || keys['arrowup']) newY -= player.speed;
    if (keys['s'] || keys['arrowdown']) newY += player.speed;
    if (keys['a'] || keys['arrowleft']) newX -= player.speed;
    if (keys['d'] || keys['arrowright']) newX += player.speed;

    // Check collision before moving
    if (!wouldCollide(newX, player.y, player.width, player.height)) {
        player.x = newX;
    }
    if (!wouldCollide(player.x, newY, player.width, player.height)) {
        player.y = newY;
    }
}

// Update killer (AI - chase player)
function updateKiller() {
    let newX = killer.x;
    let newY = killer.y;

    // Simple AI: move towards player
    if (player.x < killer.x) newX -= killer.speed;
    if (player.x > killer.x) newX += killer.speed;
    if (player.y < killer.y) newY -= killer.speed;
    if (player.y > killer.y) newY += killer.speed;

    // Check collision before moving
    if (!wouldCollide(newX, killer.y, killer.width, killer.height)) {
        killer.x = newX;
    }
    if (!wouldCollide(killer.x, newY, killer.width, killer.height)) {
        killer.y = newY;
    }

    // Check if killer caught player
    if (checkCollision(player, killer)) {
        gameOver();
    }
}

// Draw everything
function draw() {
    // Clear canvas
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid pattern (ground)
    ctx.strokeStyle = '#2a2a2a';
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
    }
    for (let i = 0; i < canvas.height; i += 40) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
    }

    // Draw obstacles
    ctx.fillStyle = '#7F8C8D';
    for (let obstacle of obstacles) {
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
        // Add some shading
        ctx.fillStyle = '#95A5A6';
        ctx.fillRect(obstacle.x + 2, obstacle.y + 2, obstacle.width - 4, obstacle.height - 4);
        ctx.fillStyle = '#7F8C8D';
    }

    // Draw survivor
    drawSurvivor(player.x, player.y);

    // Draw killer
    drawKiller(killer.x, killer.y);
}

// Game loop
function gameLoop() {
    if (!gameRunning) return;

    updatePlayer();
    updateKiller();
    draw();

    // Update timer
    elapsedTime = Math.floor((Date.now() - startTime) / 1000);
    document.getElementById('timer').textContent = elapsedTime;

    requestAnimationFrame(gameLoop);
}

// Game over function
function gameOver() {
    gameRunning = false;
    document.getElementById('finalTime').textContent = elapsedTime;
    document.getElementById('gameOverModal').style.display = 'flex';
}

// Restart game
document.getElementById('restartBtn').addEventListener('click', () => {
    gameRunning = true;
    startTime = Date.now();
    elapsedTime = 0;

    // Reset positions
    player.x = 100;
    player.y = 300;
    killer.x = 700;
    killer.y = 300;

    // Hide modal
    document.getElementById('gameOverModal').style.display = 'none';

    gameLoop();
});

// Start game
gameLoop();
