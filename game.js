// Canvas setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = 760;
canvas.height = 500;

// Game state
let gameRunning = false;
let score = 0;
let health = 100;
let level = 1;
let keys = {};

// Game objects
let player = {
    x: canvas.width / 2 - 20,
    y: canvas.height - 60,
    width: 40,
    height: 40,
    speed: 6,
    color: '#00ff88'
};

let bullets = [];
let enemies = [];
let asteroids = [];
let particles = [];
let stars = [];

// Initialize stars for background
for (let i = 0; i < 100; i++) {
    stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 1.5,
        speed: Math.random() * 0.5 + 0.2
    });
}

// Event listeners
document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('restartBtn').addEventListener('click', restartGame);

document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if (e.key === ' ' && gameRunning) {
        e.preventDefault();
        shootBullet();
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

function startGame() {
    document.getElementById('startScreen').classList.add('hidden');
    gameRunning = true;
    score = 0;
    health = 100;
    level = 1;
    bullets = [];
    enemies = [];
    asteroids = [];
    particles = [];
    updateUI();
    gameLoop();
}

function restartGame() {
    document.getElementById('gameOver').classList.add('hidden');
    player.x = canvas.width / 2 - 20;
    startGame();
}

function shootBullet() {
    bullets.push({
        x: player.x + player.width / 2 - 2,
        y: player.y,
        width: 4,
        height: 15,
        speed: 8,
        color: '#ffff00'
    });
}

function spawnEnemy() {
    enemies.push({
        x: Math.random() * (canvas.width - 30),
        y: -30,
        width: 30,
        height: 30,
        speed: 1 + level * 0.3,
        color: '#ff0066',
        health: 2
    });
}

function spawnAsteroid() {
    const size = Math.random() * 20 + 15;
    asteroids.push({
        x: Math.random() * (canvas.width - size),
        y: -size,
        width: size,
        height: size,
        speed: 2 + level * 0.2,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.1
    });
}

function createExplosion(x, y, color) {
    for (let i = 0; i < 15; i++) {
        particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 0.5) * 6,
            radius: Math.random() * 3 + 1,
            color: color,
            life: 1
        });
    }
}

function updateUI() {
    document.getElementById('score').textContent = score;
    document.getElementById('health').textContent = health;
    document.getElementById('level').textContent = level;
}

function gameOver() {
    gameRunning = false;
    document.getElementById('finalScore').textContent = score;
    document.getElementById('finalLevel').textContent = level;
    document.getElementById('gameOver').classList.remove('hidden');
}

function gameLoop() {
    if (!gameRunning) return;

    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw stars
    stars.forEach(star => {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fill();
        
        star.y += star.speed;
        if (star.y > canvas.height) {
            star.y = 0;
            star.x = Math.random() * canvas.width;
        }
    });

    // Move player
    if (keys['ArrowLeft'] && player.x > 0) {
        player.x -= player.speed;
    }
    if (keys['ArrowRight'] && player.x < canvas.width - player.width) {
        player.x += player.speed;
    }

    // Draw player (spaceship)
    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.moveTo(player.x + player.width / 2, player.y);
    ctx.lineTo(player.x, player.y + player.height);
    ctx.lineTo(player.x + player.width / 2, player.y + player.height - 10);
    ctx.lineTo(player.x + player.width, player.y + player.height);
    ctx.closePath();
    ctx.fill();
    
    // Engine glow
    ctx.fillStyle = '#ff8800';
    ctx.beginPath();
    ctx.arc(player.x + player.width / 2, player.y + player.height + 5, 5, 0, Math.PI * 2);
    ctx.fill();

    // Update and draw bullets
    bullets = bullets.filter(bullet => {
        bullet.y -= bullet.speed;
        ctx.fillStyle = bullet.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = bullet.color;
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
        ctx.shadowBlur = 0;
        return bullet.y > 0;
    });

    // Update and draw enemies
    enemies.forEach((enemy, eIndex) => {
        enemy.y += enemy.speed;
        
        // Draw enemy
        ctx.fillStyle = enemy.color;
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
        ctx.fillStyle = '#fff';
        ctx.fillRect(enemy.x + 5, enemy.y + 5, 5, 5);
        ctx.fillRect(enemy.x + 20, enemy.y + 5, 5, 5);

        // Check collision with bullets
        bullets.forEach((bullet, bIndex) => {
            if (bullet.x < enemy.x + enemy.width &&
                bullet.x + bullet.width > enemy.x &&
                bullet.y < enemy.y + enemy.height &&
                bullet.y + bullet.height > enemy.y) {
                enemy.health--;
                bullets.splice(bIndex, 1);
                if (enemy.health <= 0) {
                    createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, '#ff0066');
                    enemies.splice(eIndex, 1);
                    score += 10;
                    updateUI();
                }
            }
        });

        // Check collision with player
        if (enemy.x < player.x + player.width &&
            enemy.x + enemy.width > player.x &&
            enemy.y < player.y + player.height &&
            enemy.y + enemy.height > player.y) {
            createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, '#ff0066');
            enemies.splice(eIndex, 1);
            health -= 20;
            updateUI();
            if (health <= 0) gameOver();
        }

        // Remove if off screen
        if (enemy.y > canvas.height) {
            enemies.splice(eIndex, 1);
        }
    });

    // Update and draw asteroids
    asteroids.forEach((asteroid, aIndex) => {
        asteroid.y += asteroid.speed;
        asteroid.rotation += asteroid.rotationSpeed;

        // Draw asteroid
        ctx.save();
        ctx.translate(asteroid.x + asteroid.width / 2, asteroid.y + asteroid.height / 2);
        ctx.rotate(asteroid.rotation);
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 * i) / 8;
            const radius = asteroid.width / 2;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Check collision with bullets
        bullets.forEach((bullet, bIndex) => {
            const dist = Math.hypot(
                bullet.x - (asteroid.x + asteroid.width / 2),
                bullet.y - (asteroid.y + asteroid.height / 2)
            );
            if (dist < asteroid.width / 2) {
                createExplosion(asteroid.x + asteroid.width / 2, asteroid.y + asteroid.height / 2, '#8B4513');
                asteroids.splice(aIndex, 1);
                bullets.splice(bIndex, 1);
                score += 5;
                updateUI();
            }
        });

        // Check collision with player
        const dist = Math.hypot(
            player.x + player.width / 2 - (asteroid.x + asteroid.width / 2),
            player.y + player.height / 2 - (asteroid.y + asteroid.height / 2)
        );
        if (dist < asteroid.width / 2 + player.width / 2) {
            createExplosion(asteroid.x + asteroid.width / 2, asteroid.y + asteroid.height / 2, '#8B4513');
            asteroids.splice(aIndex, 1);
            health -= 15;
            updateUI();
            if (health <= 0) gameOver();
        }

        // Remove if off screen
        if (asteroid.y > canvas.height) {
            asteroids.splice(aIndex, 1);
        }
    });

    // Update and draw particles
    particles = particles.filter(particle => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.life -= 0.02;
        
        ctx.fillStyle = particle.color;
        ctx.globalAlpha = particle.life;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        
        return particle.life > 0;
    });

    // Spawn enemies and asteroids
    if (Math.random() < 0.02 + level * 0.005) {
        spawnEnemy();
    }
    if (Math.random() < 0.03 + level * 0.005) {
        spawnAsteroid();
    }

    // Level up
    if (score > level * 100) {
        level++;
        updateUI();
    }

    requestAnimationFrame(gameLoop);
}
