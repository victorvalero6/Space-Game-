// ==================== GAME ARRAYS ====================
let player;
let bullets = [];
let enemies = [];
let enemyBullets = [];
let stars = [];
let blackHoles = [];
let comets = [];
let powerUps = [];
let boss = null; // Boss instance

// ==================== INPUT HANDLING ====================
const keys = {};

document.addEventListener('keydown', (e) => {
    keys[e.key] = true;

    if (gameState.isRunning) {
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
            player.moveUp = true;
            e.preventDefault();
        }
        if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
            player.moveDown = true;
            e.preventDefault();
        }
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
            player.moveLeft = true;
            e.preventDefault();
        }
        if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
            player.moveRight = true;
            e.preventDefault();
        }
        if (e.key === ' ') {
            player.shoot();
            e.preventDefault();
        }
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;

    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        player.moveUp = false;
    }
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        player.moveDown = false;
    }
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        player.moveLeft = false;
    }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        player.moveRight = false;
    }
});

// ==================== SPAWNING ====================
function spawnEnemy() {
    const timeElapsed = Date.now() - gameState.gameStartTime;
    const secondsElapsed = timeElapsed / 1000;

    // Balanced enemy counts - gradual increase
    let maxEnemies;
    if (secondsElapsed < 30) {
        maxEnemies = 8; // Early game: 8 enemies
    } else if (secondsElapsed < 60) {
        maxEnemies = 12; // 30-60s: 12 enemies
    } else if (secondsElapsed < 90) {
        maxEnemies = 15; // 60-90s: 15 enemies
    } else if (secondsElapsed < 120) {
        maxEnemies = 18; // 90-120s: 18 enemies
    } else if (secondsElapsed < 180) {
        maxEnemies = 22; // 2-3min: 22 enemies
    } else {
        maxEnemies = 25; // 3min+: 25 enemies max
    }

    // Don't spawn if we've hit the limit
    if (enemies.length >= maxEnemies) {
        return;
    }

    let type;
    const rand = Math.random();

    // Progressive difficulty based on time (30s and 50s thresholds)
    if (secondsElapsed < 30) {
        // Phase 0 (0-30s): Only small enemies
        gameState.gamePhase = 0;
        type = 'small';
    } else if (secondsElapsed < 50) {
        // Phase 1 (30-50s): Small and medium enemies
        gameState.gamePhase = 1;
        if (rand < 0.65) {
            type = 'small';
        } else {
            type = 'medium';
        }
    } else {
        // Phase 2 (50s+): All enemy types
        gameState.gamePhase = 2;
        if (rand < 0.4) {
            type = 'small';
        } else if (rand < 0.75) {
            type = 'medium';
        } else {
            type = 'large';
        }
    }

    // Create enemy
    const enemy = new Enemy(type);

    // Occasionally spawn enemies at strategic Y positions
    if (Math.random() < 0.4) {
        const playerY = player ? player.y : canvas.height / 2;
        const strategies = [
            playerY - 100, // Above player
            playerY + 100, // Below player
            canvas.height * 0.25, // Top quarter
            canvas.height * 0.75, // Bottom quarter
            canvas.height * 0.5   // Middle
        ];
        const targetY = strategies[Math.floor(Math.random() * strategies.length)];
        enemy.y = Math.max(0, Math.min(canvas.height - enemy.height, targetY));
    }

    enemies.push(enemy);
}

function spawnStar() {
    stars.push(new Star());
}

function spawnBlackHole() {
    blackHoles.push(new BlackHole());
}

// ==================== UPDATE FUNCTIONS ====================
function updateScore(points) {
    gameState.score += points;
    document.getElementById('score').textContent = gameState.score;
}

function updateHealthBar() {
    const healthBar = document.getElementById('health-bar');
    const healthValue = document.getElementById('health-value');

    if (gameState.hasInfiniteLife) {
        // Show infinite life
        healthBar.style.width = '100%';
        healthBar.style.background = 'linear-gradient(90deg, #ffd700, #ffed4e)';
        healthBar.classList.remove('low');
        healthValue.textContent = '∞'; // Infinity symbol
        healthValue.style.color = '#ffd700';
    } else {
        const percentage = (player.health / CONFIG.player.maxHealth) * 100;
        healthBar.style.width = percentage + '%';
        healthBar.style.background = ''; // Reset to default
        healthValue.textContent = player.health;
        healthValue.style.color = '';

        if (percentage <= 50) {
            healthBar.classList.add('low');
        } else {
            healthBar.classList.remove('low');
        }
    }
}

function updateSurvivalTime() {
    const timerElement = document.getElementById('timer');
    const seconds = Math.floor(gameState.survivalTime / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    const timeString = `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    timerElement.textContent = timeString;

    // Color based on survival time (gets more intense over time)
    if (seconds > 180) { // 3+ minutes
        timerElement.style.color = '#ff3366'; // Red - chaos mode
    } else if (seconds > 120) { // 2+ minutes
        timerElement.style.color = '#ffcc00'; // Yellow - getting hard
    } else {
        timerElement.style.color = '#00ffff'; // Cyan - normal
    }
}

// ==================== GAME LOOP ====================
function gameLoop(timestamp) {
    if (!gameState.isRunning) return;

    // Update survival time
    const timeElapsed = timestamp - gameState.gameStartTime;
    gameState.survivalTime = timeElapsed;
    const secondsElapsed = timeElapsed / 1000; // Convert to seconds for difficulty scaling

    // Update survival time display
    updateSurvivalTime();

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw and update animated space background
    spaceBackground.update();
    spaceBackground.draw();

    // Handle explosion animation
    if (gameState.explosionActive) {
        const explosionElapsed = timestamp - gameState.explosionStartTime;
        const explosionProgress = explosionElapsed / gameState.explosionDuration;

        if (explosionProgress >= 1) {
            // Explosion finished
            gameState.explosionActive = false;
            gameState.explosionIntensity = 0;
        } else {
            // Calculate intensity (peaks quickly then fades)
            if (explosionProgress < 0.2) {
                // Quick rise
                gameState.explosionIntensity = explosionProgress / 0.2;
            } else {
                // Slow fade
                gameState.explosionIntensity = 1 - ((explosionProgress - 0.2) / 0.8);
            }

            // Red screen flash
            const alpha = gameState.explosionIntensity * 0.7;
            ctx.fillStyle = `rgba(255, 50, 50, ${alpha})`;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Expanding shockwave rings
            const maxRadius = Math.max(canvas.width, canvas.height) * 1.5;
            const ringRadius = maxRadius * explosionProgress;

            for (let i = 0; i < 3; i++) {
                const offset = i * 100;
                const currentRadius = ringRadius - offset;

                if (currentRadius > 0) {
                    const ringAlpha = gameState.explosionIntensity * (1 - i * 0.3) * 0.5;
                    ctx.strokeStyle = `rgba(255, 100, 100, ${ringAlpha})`;
                    ctx.lineWidth = 5;
                    ctx.shadowBlur = 20;
                    ctx.shadowColor = 'rgba(255, 50, 50, 0.8)';
                    ctx.beginPath();
                    ctx.arc(canvas.width / 2, canvas.height / 2, currentRadius, 0, Math.PI * 2);
                    ctx.stroke();
                }
            }

            // Particle effects
            for (let i = 0; i < 30; i++) {
                const angle = (Math.PI * 2 * i) / 30;
                const distance = ringRadius * 0.5;
                const x = canvas.width / 2 + Math.cos(angle) * distance;
                const y = canvas.height / 2 + Math.sin(angle) * distance;
                const size = 3 + Math.random() * 3;

                const particleAlpha = gameState.explosionIntensity * (0.5 + Math.random() * 0.5);
                ctx.fillStyle = `rgba(255, ${100 + Math.random() * 100}, 50, ${particleAlpha})`;
                ctx.shadowBlur = 15;
                ctx.shadowColor = 'rgba(255, 150, 50, 0.8)';
                ctx.beginPath();
                ctx.arc(x, y, size, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    // Update and draw player
    player.update();
    player.draw();

    // Update and draw bullets
    bullets = bullets.filter(bullet => {
        bullet.update();
        bullet.draw();
        return !bullet.isOffScreen();
    });

    // Update and draw enemy bullets
    enemyBullets = enemyBullets.filter(bullet => {
        bullet.update();
        bullet.draw();

        // Check collision with player
        if (checkCollision(bullet, player)) {
            player.takeDamage(CONFIG.enemyBullet.damage);
            return false;
        }

        return !bullet.isOffScreen();
    });


    // PHASE-BASED SPAWN INTERVAL
    // Fixed intervals that get faster as game progresses
    let spawnInterval;
    if (secondsElapsed < 30) {
        spawnInterval = 1500; // 1.5s - slow start (1 enemy per 1.5s)
    } else if (secondsElapsed < 60) {
        spawnInterval = 1200; // 1.2s - getting faster (2 enemies per 1.2s)
    } else if (secondsElapsed < 120) {
        spawnInterval = 1000; // 1.0s - moderate (4-8 enemies per 1s)
    } else if (secondsElapsed < 180) {
        spawnInterval = 800;  // 0.8s - fast (16 enemies per 0.8s)
    } else {
        spawnInterval = 600;  // 0.6s - very fast (32+ enemies per 0.6s)
    }

    // Spawn enemies (pause during explosion)
    if (!gameState.explosionActive && timestamp - gameState.lastSpawnTime > spawnInterval) {
        spawnEnemy(); // Now spawns multiple enemies based on time multiplier
        gameState.lastSpawnTime = timestamp;
    }


    // Spawn stars
    if (timestamp - gameState.lastStarSpawnTime > CONFIG.star.spawnInterval) {
        spawnStar();
        gameState.lastStarSpawnTime = timestamp;
    }

    // Spawn comets (infinite life power-up) - Random intervals between 20-40 seconds
    if (!gameState.lastCometSpawnTime) {
        gameState.lastCometSpawnTime = timestamp;
        gameState.nextCometInterval = 20000 + Math.random() * 20000; // 20-40 seconds
    }
    if (timestamp - gameState.lastCometSpawnTime > gameState.nextCometInterval) {
        comets.push(new Comet());
        gameState.lastCometSpawnTime = timestamp;
        gameState.nextCometInterval = 20000 + Math.random() * 20000; // Next one in 20-40 seconds
    }

    // Update and draw enemies
    enemies = enemies.filter(enemy => {
        enemy.update();
        enemy.draw();

        // Check collision with player
        if (checkCollision(enemy, player)) {
            if (!gameState.hasInfiniteLife) {
                player.health = 0;
                gameOver(false);
            }
            return false; // Remove enemy even if player is invincible
        }

        // Check collision with bullets
        for (let i = bullets.length - 1; i >= 0; i--) {
            if (checkCollision(bullets[i], enemy)) {
                bullets.splice(i, 1);
                gameState.enemiesKilled++;
                updateScore(enemy.type === 'small' ? 10 : enemy.type === 'medium' ? 25 : 50);
                return false;
            }
        }

        return !enemy.isOffScreen();
    });

    // Update and draw stars
    stars = stars.filter(star => {
        star.update();
        star.draw();

        // Check collision with player
        if (checkCollision(star, player)) {
            player.heal(CONFIG.star.healAmount);
            return false;
        }

        return !star.isOffScreen();
    });

    // ==================== BOSS LOGIC ====================
    // Spawn boss at 1 minute (60 seconds)
    if (secondsElapsed >= 60 && !gameState.bossSpawned) {
        boss = new Boss();
        gameState.bossSpawned = true;
        gameState.bossActive = true;
        console.log('BOSS SPAWNED!');
    }

    // Update and draw boss
    if (boss && gameState.bossActive) {
        boss.update();
        boss.draw();

        // Check collision with player
        if (checkCollision(boss, player)) {
            if (!gameState.hasInfiniteLife) {
                player.health = 0;
                gameOver(false);
            }
        }

        // Check collision with player bullets
        for (let i = bullets.length - 1; i >= 0; i--) {
            if (checkCollision(bullets[i], boss)) {
                bullets.splice(i, 1);
                boss.takeDamage(CONFIG.bullet.damage);

                // Check if boss is defeated
                if (boss.isDead()) {
                    gameState.bossActive = false;
                    // Victory!
                    gameOver(true);
                }
            }
        }
    }

    // Spawn black holes - MULTIPLE spawns after 1 minute
    if (secondsElapsed >= 60) {
        // After 1 minute, spawn black holes periodically
        if (!gameState.lastBlackHoleSpawnTime) {
            gameState.lastBlackHoleSpawnTime = timestamp;
            gameState.nextBlackHoleInterval = 45000 + Math.random() * 45000; // 45-90 seconds
        }

        if (timestamp - gameState.lastBlackHoleSpawnTime >= gameState.nextBlackHoleInterval) {
            spawnBlackHole();
            gameState.lastBlackHoleSpawnTime = timestamp;
            gameState.nextBlackHoleInterval = 45000 + Math.random() * 45000; // Next one in 45-90 seconds
        }
    }

    // Update and draw black holes
    blackHoles = blackHoles.filter(blackHole => {
        blackHole.update();
        blackHole.draw();

        // Check collision with player
        if (checkCollision(blackHole, player)) {
            // DESTROY ALL ENEMIES!
            const enemiesDestroyed = enemies.length;

            // Award points for each enemy destroyed
            enemies.forEach(enemy => {
                const points = enemy.type === 'small' ? 10 : enemy.type === 'medium' ? 25 : 50;
                updateScore(points);
                gameState.enemiesKilled++;
            });

            // Clear all enemies and enemy bullets
            enemies = [];
            enemyBullets = [];

            // TRIGGER EXPLOSION ANIMATION
            gameState.explosionActive = true;
            gameState.explosionStartTime = timestamp;
            gameState.explosionIntensity = 0;

            // PLAY EXPLOSION SOUND
            const explosionSound = document.getElementById('explosion-sound');
            explosionSound.currentTime = 0;
            explosionSound.volume = 0.7;
            explosionSound.play().catch(error => {
                console.log('Explosion sound error:', error);
            });

            console.log(`BLACK HOLE ACTIVATED! Destroyed ${enemiesDestroyed} enemies! Explosion triggered!`);

            return false; // Remove the black hole
        }

        return !blackHole.isOffScreen();
    });

    // Update and draw comets (Heal to full HP)
    comets = comets.filter(comet => {
        comet.update();
        comet.draw();

        // Check collision with player
        if (checkCollision(comet, player)) {
            // HEAL TO FULL HP
            player.health = CONFIG.player.maxHealth;
            updateHealthBar();

            // Visual feedback
            console.log('COMET COLLECTED! Health restored to 100%');

            return false; // Remove the comet
        }

        return !comet.isOffScreen();
    });

    // Spawn Power-Ups (Weapons)
    if (!gameState.lastPowerUpSpawnTime) {
        gameState.lastPowerUpSpawnTime = timestamp;
        gameState.nextPowerUpInterval = 25000 + Math.random() * 20000; // 25-45 seconds
    }

    if (timestamp - gameState.lastPowerUpSpawnTime > gameState.nextPowerUpInterval) {
        // Randomly choose between Satellite and Supernova (both available early)
        if (Math.random() > 0.5) {
            powerUps.push(new Satellite());
        } else {
            powerUps.push(new Supernova());
        }

        gameState.lastPowerUpSpawnTime = timestamp;
        gameState.nextPowerUpInterval = 25000 + Math.random() * 20000;
    }

    // Update and draw Power-Ups
    powerUps = powerUps.filter(powerUp => {
        powerUp.update();
        powerUp.draw();

        // Check collision with player
        if (checkCollision(powerUp, player)) {
            // ACTIVATE WEAPON POWER-UP
            gameState.weaponType = powerUp.type;
            gameState.weaponPowerUpTime = timestamp;

            console.log(`POWER-UP COLLECTED: ${powerUp.type.toUpperCase()} SHOT!`);

            return false; // Remove power-up
        }

        return !powerUp.isOffScreen();
    });

    // Check Power-Up Duration (15 seconds)
    if (gameState.weaponType !== 'normal') {
        if (timestamp - gameState.weaponPowerUpTime > 15000) {
            gameState.weaponType = 'normal';
            console.log('WEAPON POWER-UP EXPIRED');
        }
    }

    requestAnimationFrame(gameLoop);
}

// ==================== AUDIO HANDLING ====================
function playMenuMusic() {
    const menuMusic = document.getElementById('menu-music');
    menuMusic.volume = 0.5;

    // Try to play the music
    menuMusic.play().catch(error => {
        console.log('Menu music autoplay prevented:', error);
        // If autoplay fails, play on first user interaction
        document.addEventListener('click', () => {
            menuMusic.play();
        }, { once: true });
    });
}

// Start menu music when script loads (on menu screen)
playMenuMusic();

// ==================== GAME STATE MANAGEMENT ====================
function startGame() {
    // Stop menu music
    const menuMusic = document.getElementById('menu-music');
    menuMusic.pause();
    menuMusic.currentTime = 0;

    // Stop game over music (if restarting)
    const gameOverMusic = document.getElementById('gameover-music');
    gameOverMusic.pause();
    gameOverMusic.currentTime = 0;

    // Reset game state
    gameState.isRunning = true;
    gameState.score = 0;
    gameState.enemiesKilled = 0;
    gameState.currentSpawnInterval = CONFIG.spawnInterval;

    // Reset arrays
    bullets = [];
    enemies = [];
    enemyBullets = [];
    stars = [];
    blackHoles = [];
    comets = [];
    powerUps = [];
    boss = null; // Reset boss

    // Reset infinite life
    gameState.hasInfiniteLife = false;

    // Reset boss state
    gameState.bossSpawned = false;
    gameState.bossActive = false;

    // Reset weapon
    gameState.weaponType = 'normal';

    // Create player
    player = new Player();

    // Update UI
    document.getElementById('score').textContent = '0';
    updateHealthBar();

    // Show HUD
    document.getElementById('hud').style.display = 'flex';

    // Show game screen (hide start screen)
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('gameover-screen').classList.add('hidden');

    // Start background music
    const music = document.getElementById('background-music');
    music.currentTime = 0; // Reset to beginning
    music.volume = 0.5; // Set volume to 50%
    music.play().catch(error => {
        console.log('Audio autoplay prevented:', error);
        // Music will play after user interaction
    });

    // Start game loop with proper timestamp initialization
    requestAnimationFrame((timestamp) => {
        gameState.gameStartTime = timestamp;
        gameState.lastSpawnTime = timestamp;
        gameState.lastStarSpawnTime = timestamp;
        gameState.timeRemaining = CONFIG.gameDuration;

        // Set random time for black hole to spawn (between 15-45 seconds)
        gameState.blackHoleSpawnTime = 15000 + Math.random() * 30000; // 15-45 seconds in ms
        gameState.blackHoleSpawned = false;

        gameLoop(timestamp);
    });
}

function gameOver(isVictory = false) {
    gameState.isRunning = false;

    // Stop background music
    const music = document.getElementById('background-music');
    music.pause();

    // Play Game Over Music
    const gameOverMusic = document.getElementById('gameover-music');
    gameOverMusic.currentTime = 0;
    gameOverMusic.volume = 0.6;
    gameOverMusic.play().catch(e => console.log('Game over music play failed:', e));

    // Update final stats
    document.getElementById('final-score').textContent = gameState.score;
    document.getElementById('enemies-killed').textContent = gameState.enemiesKilled;

    // Show victory or defeat message
    const gameOverTitle = document.getElementById('gameover-title');
    if (isVictory) {
        gameOverTitle.textContent = 'VICTORY!';
        gameOverTitle.style.color = '#00ff88';
        gameOverTitle.style.textShadow = '0 0 30px rgba(0, 255, 136, 0.8)';
    } else {
        gameOverTitle.textContent = 'GAME OVER';
        gameOverTitle.style.color = '#ff3366';
        gameOverTitle.style.textShadow = '0 0 30px rgba(255, 51, 102, 0.8)';
    }

    // Hide HUD
    document.getElementById('hud').style.display = 'none';

    // Show game over screen
    setTimeout(() => {
        document.getElementById('gameover-screen').classList.remove('hidden');
    }, 500);
}

// Event listeners for buttons
document.getElementById('start-button').addEventListener('click', startGame);
document.getElementById('restart-button').addEventListener('click', startGame);
