// ==================== GAME CONFIGURATION ====================
const CONFIG = {
    canvas: {
        width: window.innerWidth,
        height: window.innerHeight
    },
    player: {
        radius: 25,
        speed: 5,
        maxHealth: 100,
        startX: 150,
        startY: null, // Will be set to center on init
        fireRate: 300 // ms between shots
    },
    enemies: {
        small: {
            width: 30,
            height: 30,
            speed: 4,
            color: '#4c9be6',
            glowColor: 'rgba(76, 155, 230, 0.6)',
            canShoot: false,
            dodgeable: true,
            spawnChance: 0.4
        },
        medium: {
            width: 50,
            height: 50,
            speed: 3,
            color: '#e6a84c',
            glowColor: 'rgba(230, 168, 76, 0.6)',
            canShoot: true,
            shootInterval: 2000,
            dodgeable: true,
            spawnChance: 0.35
        },
        large: {
            width: 80,
            height: 80,
            speed: 2,
            color: '#e64c4c',
            glowColor: 'rgba(230, 76, 76, 0.7)',
            canShoot: true,
            shootInterval: 1500,
            dodgeable: false,
            spawnChance: 0.25
        }
    },
    bullet: {
        width: 30,
        height: 30,
        speed: 10,
        color: '#00ffff',
        damage: 50
    },
    enemyBullet: {
        width: 30,
        height: 30,
        speed: 6,
        color: '#ff3366',
        damage: 50
    },
    star: {
        width: 25,
        height: 25,
        speed: 2,
        healAmount: 20,
        spawnInterval: 8000
    },
    blackHole: {
        radius: 20,
        speed: 1.5,
        spawnOnce: true // Only spawns once per game
    },
    spawnInterval: 1500,
    difficultyIncrease: 0.98,
    minSpawnInterval: 200, // Minimum spawn interval for maximum chaos
    difficultyAcceleration: 0.9995 // Gradual difficulty increase over time
};

// ==================== GAME STATE ====================
const gameState = {
    isRunning: false,
    score: 0,
    enemiesKilled: 0,
    lastSpawnTime: 0,
    lastStarSpawnTime: 0,
    blackHoleSpawned: false,
    blackHoleSpawnTime: 0,
    currentSpawnInterval: CONFIG.spawnInterval,
    gameStartTime: 0,
    survivalTime: 0,
    gamePhase: 0,
    explosionActive: false,
    explosionStartTime: 0,
    explosionDuration: 3000,
    explosionIntensity: 0,
    weaponType: 'normal', // 'normal', 'triple', 'radial'
    weaponPowerUpTime: 0 // When power-up was collected
};

// ==================== CANVAS SETUP ====================
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    CONFIG.canvas.width = canvas.width;
    CONFIG.canvas.height = canvas.height;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// ==================== ANIMATED SPACE BACKGROUND ====================
class SpaceBackground {
    constructor() {
        this.stars = [];
        this.planets = [];
        this.nebulaClouds = [];
        this.initialize();
    }

    initialize() {
        // Create varied stars
        for (let i = 0; i < 150; i++) {
            this.stars.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: Math.random() * 2 + 0.5,
                brightness: Math.random(),
                twinkleSpeed: Math.random() * 0.02 + 0.01,
                twinklePhase: Math.random() * Math.PI * 2,
                speed: Math.random() * 0.3 + 0.1,
                type: Math.random() > 0.7 ? 'bright' : (Math.random() > 0.5 ? 'normal' : 'dim')
            });
        }

        // Create distant planets
        const planetCount = 3;
        for (let i = 0; i < planetCount; i++) {
            this.planets.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: Math.random() * 30 + 20,
                color: this.getRandomPlanetColor(),
                hasRings: Math.random() > 0.5,
                ringColor: `rgba(${150 + Math.random() * 100}, ${150 + Math.random() * 100}, ${200 + Math.random() * 55}, 0.3)`,
                speed: Math.random() * 0.15 + 0.05,
                rotation: Math.random() * Math.PI * 2
            });
        }

        // Create nebula clouds
        for (let i = 0; i < 5; i++) {
            this.nebulaClouds.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: Math.random() * 200 + 100,
                color: this.getRandomNebulaColor(),
                speed: Math.random() * 0.08 + 0.02,
                opacity: Math.random() * 0.15 + 0.05
            });
        }
    }

    getRandomPlanetColor() {
        const colors = [
            'rgba(180, 140, 100, 0.4)', // Brown
            'rgba(100, 150, 200, 0.4)', // Blue
            'rgba(200, 150, 100, 0.4)', // Orange
            'rgba(150, 100, 150, 0.4)', // Purple
            'rgba(100, 180, 150, 0.4)'  // Teal
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    getRandomNebulaColor() {
        const colors = [
            'rgba(138, 43, 226, 0.15)',  // Purple
            'rgba(75, 0, 130, 0.12)',    // Indigo
            'rgba(230, 76, 155, 0.1)',   // Pink
            'rgba(76, 155, 230, 0.12)'   // Blue
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    update() {
        // Update stars
        this.stars.forEach(star => {
            star.x -= star.speed;
            if (star.x < -10) {
                star.x = canvas.width + 10;
                star.y = Math.random() * canvas.height;
            }
            star.twinklePhase += star.twinkleSpeed;
        });

        // Update planets
        this.planets.forEach(planet => {
            planet.x -= planet.speed;
            if (planet.x < -planet.size - 50) {
                planet.x = canvas.width + planet.size + 50;
                planet.y = Math.random() * canvas.height;
            }
            planet.rotation += 0.001;
        });

        // Update nebula clouds
        this.nebulaClouds.forEach(cloud => {
            cloud.x -= cloud.speed;
            if (cloud.x < -cloud.size) {
                cloud.x = canvas.width + cloud.size;
                cloud.y = Math.random() * canvas.height;
            }
        });
    }

    draw() {
        ctx.save();

        // Draw nebula clouds (furthest back)
        this.nebulaClouds.forEach(cloud => {
            const gradient = ctx.createRadialGradient(
                cloud.x, cloud.y, 0,
                cloud.x, cloud.y, cloud.size
            );
            gradient.addColorStop(0, cloud.color);
            gradient.addColorStop(1, 'transparent');

            ctx.fillStyle = gradient;
            ctx.globalAlpha = cloud.opacity;
            ctx.beginPath();
            ctx.arc(cloud.x, cloud.y, cloud.size, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.globalAlpha = 1;

        // Draw planets
        this.planets.forEach(planet => {
            ctx.save();
            ctx.translate(planet.x, planet.y);
            ctx.rotate(planet.rotation);

            // Draw rings if planet has them
            if (planet.hasRings) {
                ctx.strokeStyle = planet.ringColor;
                ctx.lineWidth = planet.size * 0.15;
                ctx.beginPath();
                ctx.ellipse(0, 0, planet.size * 1.5, planet.size * 0.4, 0, 0, Math.PI * 2);
                ctx.stroke();
            }

            // Draw planet body
            const planetGradient = ctx.createRadialGradient(
                -planet.size * 0.3, -planet.size * 0.3, 0,
                0, 0, planet.size
            );
            planetGradient.addColorStop(0, planet.color.replace('0.4', '0.6'));
            planetGradient.addColorStop(1, planet.color.replace('0.4', '0.2'));

            ctx.fillStyle = planetGradient;
            ctx.beginPath();
            ctx.arc(0, 0, planet.size, 0, Math.PI * 2);
            ctx.fill();

            // Add some surface detail
            ctx.fillStyle = planet.color.replace('0.4', '0.15');
            ctx.beginPath();
            ctx.arc(planet.size * 0.3, planet.size * 0.2, planet.size * 0.3, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();
        });

        // Draw stars (closest)
        this.stars.forEach(star => {
            const twinkle = Math.sin(star.twinklePhase) * 0.5 + 0.5;
            let alpha, size;

            switch (star.type) {
                case 'bright':
                    alpha = 0.8 + twinkle * 0.2;
                    size = star.size * (1 + twinkle * 0.3);
                    ctx.shadowBlur = 3;
                    ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
                    break;
                case 'normal':
                    alpha = 0.5 + twinkle * 0.3;
                    size = star.size;
                    ctx.shadowBlur = 1;
                    ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
                    break;
                case 'dim':
                    alpha = 0.3 + twinkle * 0.2;
                    size = star.size * 0.7;
                    ctx.shadowBlur = 0;
                    break;
            }

            ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
            ctx.beginPath();
            ctx.arc(star.x, star.y, size, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.restore();
    }
}

const spaceBackground = new SpaceBackground();

// ==================== GAME OBJECTS ====================
class Player {
    constructor() {
        this.radius = CONFIG.player.radius;
        this.x = CONFIG.player.startX;
        this.y = canvas.height / 2;
        this.speed = CONFIG.player.speed;
        this.health = CONFIG.player.maxHealth;
        this.lastFireTime = 0;
        this.moveUp = false;
        this.moveDown = false;
        this.moveLeft = false;
        this.moveRight = false;
    }

    update() {
        if (this.moveUp && this.y - this.radius > 0) {
            this.y -= this.speed;
        }
        if (this.moveDown && this.y + this.radius < canvas.height) {
            this.y += this.speed;
        }
        if (this.moveLeft && this.x - this.radius > 0) {
            this.x -= this.speed;
        }
        if (this.moveRight && this.x + this.radius < canvas.width) {
            this.x += this.speed;
        }
    }

    draw() {
        ctx.save();

        // Main circular body with gradient
        const gradient = ctx.createRadialGradient(
            this.x - 5, this.y - 5, 5,
            this.x, this.y, this.radius
        );
        gradient.addColorStop(0, '#ab8ce6');
        gradient.addColorStop(0.5, '#8b6ce6');
        gradient.addColorStop(1, '#6b4ce6');

        ctx.fillStyle = gradient;
        ctx.shadowBlur = 25;
        ctx.shadowColor = '#6b4ce6';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();

        // Inner ring detail
        ctx.strokeStyle = '#ab8ce6';
        ctx.lineWidth = 2;
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius - 5, 0, Math.PI * 2);
        ctx.stroke();

        // Cockpit/center
        ctx.fillStyle = '#00ffff';
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 8, 0, Math.PI * 2);
        ctx.fill();

        // Engine glow points (4 directions)
        ctx.fillStyle = '#ff3366';
        ctx.shadowColor = '#ff3366';
        ctx.shadowBlur = 10;

        // Right
        ctx.beginPath();
        ctx.arc(this.x + this.radius - 5, this.y, 4, 0, Math.PI * 2);
        ctx.fill();

        // Left
        ctx.beginPath();
        ctx.arc(this.x - this.radius + 5, this.y, 4, 0, Math.PI * 2);
        ctx.fill();

        // Top
        ctx.beginPath();
        ctx.arc(this.x, this.y - this.radius + 5, 4, 0, Math.PI * 2);
        ctx.fill();

        // Bottom
        ctx.beginPath();
        ctx.arc(this.x, this.y + this.radius - 5, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    shoot() {
        const now = Date.now();
        if (now - this.lastFireTime > CONFIG.player.fireRate) {
            const bulletX = this.x + this.radius;
            const bulletY = this.y;

            switch (gameState.weaponType) {
                case 'normal':
                    // Single bullet forward
                    bullets.push(new Bullet(bulletX, bulletY));
                    break;

                case 'triple':
                    // Three bullets: center, up-diagonal, down-diagonal
                    bullets.push(new Bullet(bulletX, bulletY)); // Center
                    bullets.push(new Bullet(bulletX, bulletY - 15, 0, -2)); // Up diagonal
                    bullets.push(new Bullet(bulletX, bulletY + 15, 0, 2)); // Down diagonal
                    break;

                case 'radial':
                    // 8 bullets in all directions (like a star)
                    for (let i = 0; i < 8; i++) {
                        const angle = (Math.PI * 2 * i) / 8;
                        const vx = Math.cos(angle) * 8;
                        const vy = Math.sin(angle) * 8;
                        bullets.push(new Bullet(this.x, this.y, vx, vy));
                    }
                    break;
            }

            this.lastFireTime = now;
        }
    }

    takeDamage(amount) {
        // Check if player has infinite life
        if (gameState.hasInfiniteLife) {
            return; // No damage taken!
        }

        this.health -= amount;
        if (this.health < 0) this.health = 0;
        updateHealthBar();

        if (this.health <= 0) {
            gameOver(false); // false = lost
        }
    }

    heal(amount) {
        this.health += amount;
        if (this.health > CONFIG.player.maxHealth) {
            this.health = CONFIG.player.maxHealth;
        }
        updateHealthBar();
    }

    // Helper for collision detection
    get width() { return this.radius * 2; }
    get height() { return this.radius * 2; }
}

class Bullet {
    constructor(x, y, vx = null, vy = null) {
        this.x = x;
        this.y = y;
        this.width = CONFIG.bullet.width;
        this.height = CONFIG.bullet.height;

        // Support custom velocities for multi-directional shots
        if (vx !== null && vy !== null) {
            this.vx = vx;
            this.vy = vy;
        } else {
            this.vx = CONFIG.bullet.speed;
            this.vy = 0;
        }
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
    }

    draw() {
        ctx.save();
        ctx.fillStyle = CONFIG.bullet.color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = CONFIG.bullet.color;

        // Rotate bullet based on velocity
        const angle = Math.atan2(this.vy, this.vx);
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.rotate(angle);
        ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);

        // Bullet trail
        const gradient = ctx.createLinearGradient(-10, 0, 0, 0);
        gradient.addColorStop(0, 'transparent');
        gradient.addColorStop(1, CONFIG.bullet.color);
        ctx.fillStyle = gradient;
        ctx.fillRect(-10 - this.width / 2, -this.height / 2, 10, this.height);
        ctx.restore();
    }

    isOffScreen() {
        return this.x > canvas.width + 50 || this.x < -50 || this.y < -50 || this.y > canvas.height + 50;
    }
}

class EnemyBullet {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = CONFIG.enemyBullet.width;
        this.height = CONFIG.enemyBullet.height;
        this.speed = CONFIG.enemyBullet.speed;
    }

    update() {
        this.x -= this.speed;
    }

    draw() {
        ctx.save();
        ctx.fillStyle = CONFIG.enemyBullet.color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = CONFIG.enemyBullet.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.width / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    isOffScreen() {
        return this.x < -this.width;
    }
}

class Enemy {
    constructor(type) {
        this.type = type;
        const config = CONFIG.enemies[type];
        this.width = config.width;
        this.height = config.height;
        this.speed = config.speed;
        this.color = config.color;
        this.glowColor = config.glowColor;
        this.canShoot = config.canShoot;
        this.dodgeable = config.dodgeable;
        this.x = canvas.width;
        this.y = Math.random() * (canvas.height - this.height);
        this.lastShootTime = Date.now();
        this.shootInterval = config.shootInterval || 0;
    }

    update() {
        this.x -= this.speed;

        // Shoot if capable
        if (this.canShoot) {
            const now = Date.now();
            if (now - this.lastShootTime > this.shootInterval) {
                enemyBullets.push(new EnemyBullet(this.x, this.y + this.height / 2));
                this.lastShootTime = now;
            }
        }
    }

    draw() {
        ctx.save();
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 20;
        ctx.shadowColor = this.glowColor;

        // Draw enemy based on type
        if (this.type === 'small') {
            // Small circular enemy
            ctx.beginPath();
            ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 2, 0, Math.PI * 2);
            ctx.fill();
        } else if (this.type === 'medium') {
            // Medium hexagonal enemy
            const centerX = this.x + this.width / 2;
            const centerY = this.y + this.height / 2;
            const radius = this.width / 2;

            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
                const angle = (Math.PI / 3) * i;
                const x = centerX + radius * Math.cos(angle);
                const y = centerY + radius * Math.sin(angle);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.fill();

            // Weapon indicator
            if (this.canShoot) {
                ctx.fillStyle = '#ff3366';
                ctx.beginPath();
                ctx.arc(this.x, this.y + this.height / 2, 4, 0, Math.PI * 2);
                ctx.fill();
            }
        } else if (this.type === 'large') {
            // Large square enemy with details
            ctx.fillRect(this.x, this.y, this.width, this.height);

            // Inner details
            ctx.fillStyle = '#ff6666';
            ctx.fillRect(this.x + 10, this.y + 10, this.width - 20, this.height - 20);

            // Weapons
            ctx.fillStyle = '#ff3366';
            ctx.shadowBlur = 15;
            ctx.beginPath();
            ctx.arc(this.x, this.y + this.height / 4, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(this.x, this.y + (3 * this.height / 4), 5, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }

    isOffScreen() {
        return this.x + this.width < 0;
    }
}

class Star {
    constructor() {
        this.width = CONFIG.star.width;
        this.height = CONFIG.star.height;
        this.speed = CONFIG.star.speed;
        this.x = canvas.width;
        this.y = Math.random() * (canvas.height - this.height);
        this.rotation = 0;
    }

    update() {
        this.x -= this.speed;
        this.rotation += 0.05;
    }

    draw() {
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.rotate(this.rotation);

        // Draw star shape
        ctx.fillStyle = '#ffd700';
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#ffd700';

        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
            const x = Math.cos(angle) * this.width / 2;
            const y = Math.sin(angle) * this.height / 2;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);

            const innerAngle = angle + Math.PI / 5;
            const innerX = Math.cos(innerAngle) * this.width / 4;
            const innerY = Math.sin(innerAngle) * this.height / 4;
            ctx.lineTo(innerX, innerY);
        }
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }

    isOffScreen() {
        return this.x + this.width < 0;
    }
}

class BlackHole {
    constructor() {
        this.radius = CONFIG.blackHole.radius;
        this.speed = CONFIG.blackHole.speed;
        this.x = canvas.width;
        this.y = Math.random() * (canvas.height - this.radius * 2) + this.radius;
        this.rotation = 0;
        this.pulsePhase = 0;
    }

    update() {
        this.x -= this.speed;
        this.rotation += 0.08;
        this.pulsePhase += 0.1;
    }

    draw() {
        ctx.save();

        // Pulsing effect
        const pulse = Math.sin(this.pulsePhase) * 0.2 + 1;
        const currentRadius = this.radius * pulse;

        // Outer gravitational distortion rings
        for (let i = 3; i > 0; i--) {
            const ringRadius = currentRadius + (i * 8);
            const gradient = ctx.createRadialGradient(
                this.x, this.y, currentRadius,
                this.x, this.y, ringRadius
            );
            gradient.addColorStop(0, 'rgba(138, 43, 226, 0.3)');
            gradient.addColorStop(0.5, 'rgba(75, 0, 130, 0.2)');
            gradient.addColorStop(1, 'transparent');

            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(this.x, this.y, ringRadius, 0, Math.PI * 2);
            ctx.fill();
        }

        // Accretion disk (rotating)
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 * i) / 8;
            const diskRadius = currentRadius * 1.5;
            const x = Math.cos(angle) * diskRadius;
            const y = Math.sin(angle) * diskRadius * 0.3; // Flatten for disk effect

            ctx.fillStyle = `rgba(138, 43, 226, ${0.6 - i * 0.05})`;
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#8a2be2';
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();

        // Main black hole body
        const gradient = ctx.createRadialGradient(
            this.x, this.y, 0,
            this.x, this.y, currentRadius
        );
        gradient.addColorStop(0, '#000000');
        gradient.addColorStop(0.4, '#1a0033');
        gradient.addColorStop(0.7, '#4b0082');
        gradient.addColorStop(1, '#8a2be2');

        ctx.fillStyle = gradient;
        ctx.shadowBlur = 30;
        ctx.shadowColor = '#8a2be2';
        ctx.beginPath();
        ctx.arc(this.x, this.y, currentRadius, 0, Math.PI * 2);
        ctx.fill();

        // Event horizon (pure black center)
        ctx.fillStyle = '#000000';
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(this.x, this.y, currentRadius * 0.6, 0, Math.PI * 2);
        ctx.fill();

        // Bright edge highlight
        ctx.strokeStyle = '#9370db';
        ctx.lineWidth = 2;
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#9370db';
        ctx.beginPath();
        ctx.arc(this.x, this.y, currentRadius * 0.95, 0, Math.PI * 2);
        ctx.stroke();

        ctx.restore();
    }

    isOffScreen() {
        return this.x + this.radius < 0;
    }

    // Helper for collision detection
    get width() { return this.radius * 2; }
    get height() { return this.radius * 2; }
}

class Comet {
    constructor() {
        this.width = 30;
        this.height = 30;
        this.speed = 3 + Math.random() * 2;
        this.rotation = 0;
        this.tailParticles = [];

        // Random movement direction
        const directions = ['bottom-up', 'top-down', 'diagonal-bl-tr', 'diagonal-br-tl', 'diagonal-tl-br', 'diagonal-tr-bl'];
        this.direction = directions[Math.floor(Math.random() * directions.length)];

        // Set starting position and velocity based on direction
        this.setupMovement();
    }

    setupMovement() {
        switch (this.direction) {
            case 'bottom-up':
                this.x = Math.random() * (canvas.width - this.width);
                this.y = canvas.height + 50;
                this.vx = 0;
                this.vy = -this.speed;
                break;
            case 'top-down':
                this.x = Math.random() * (canvas.width - this.width);
                this.y = -50;
                this.vx = 0;
                this.vy = this.speed;
                break;
            case 'diagonal-bl-tr': // Bottom-left to top-right
                this.x = -50;
                this.y = canvas.height + 50;
                this.vx = this.speed * 0.7;
                this.vy = -this.speed * 0.7;
                break;
            case 'diagonal-br-tl': // Bottom-right to top-left
                this.x = canvas.width + 50;
                this.y = canvas.height + 50;
                this.vx = -this.speed * 0.7;
                this.vy = -this.speed * 0.7;
                break;
            case 'diagonal-tl-br': // Top-left to bottom-right
                this.x = -50;
                this.y = -50;
                this.vx = this.speed * 0.7;
                this.vy = this.speed * 0.7;
                break;
            case 'diagonal-tr-bl': // Top-right to bottom-left
                this.x = canvas.width + 50;
                this.y = -50;
                this.vx = -this.speed * 0.7;
                this.vy = this.speed * 0.7;
                break;
        }
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.rotation += 0.05;

        // Create tail particles
        if (Math.random() > 0.7) {
            this.tailParticles.push({
                x: this.x + this.width / 2,
                y: this.y + this.height / 2,
                size: Math.random() * 4 + 2,
                life: 1,
                vx: -this.vx * 0.3 + (Math.random() - 0.5) * 2,
                vy: -this.vy * 0.3 + (Math.random() - 0.5) * 2
            });
        }

        // Update tail particles
        this.tailParticles = this.tailParticles.filter(p => {
            p.y += p.vy;
            p.x += p.vx;
            p.life -= 0.02;
            return p.life > 0;
        });
    }

    draw() {
        ctx.save();

        // Draw tail particles
        this.tailParticles.forEach(p => {
            const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
            gradient.addColorStop(0, `rgba(255, 200, 100, ${p.life})`);
            gradient.addColorStop(0.5, `rgba(255, 150, 50, ${p.life * 0.7})`);
            gradient.addColorStop(1, `rgba(255, 100, 0, 0)`);

            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        });

        // Draw comet tail (long glow in opposite direction of movement)
        const tailAngle = Math.atan2(-this.vy, -this.vx);
        const tailLength = 100;

        const tailGradient = ctx.createLinearGradient(
            this.x + this.width / 2, this.y + this.height / 2,
            this.x + this.width / 2 + Math.cos(tailAngle) * tailLength,
            this.y + this.height / 2 + Math.sin(tailAngle) * tailLength
        );
        tailGradient.addColorStop(0, 'rgba(255, 200, 100, 0.8)');
        tailGradient.addColorStop(0.5, 'rgba(255, 150, 50, 0.4)');
        tailGradient.addColorStop(1, 'transparent');

        ctx.fillStyle = tailGradient;
        ctx.beginPath();
        const perpAngle = tailAngle + Math.PI / 2;
        ctx.moveTo(
            this.x + this.width / 2 + Math.cos(perpAngle) * 10,
            this.y + this.height / 2 + Math.sin(perpAngle) * 10
        );
        ctx.lineTo(
            this.x + this.width / 2 - Math.cos(perpAngle) * 10,
            this.y + this.height / 2 - Math.sin(perpAngle) * 10
        );
        ctx.lineTo(
            this.x + this.width / 2 + Math.cos(tailAngle) * tailLength - Math.cos(perpAngle) * 5,
            this.y + this.height / 2 + Math.sin(tailAngle) * tailLength - Math.sin(perpAngle) * 5
        );
        ctx.lineTo(
            this.x + this.width / 2 + Math.cos(tailAngle) * tailLength + Math.cos(perpAngle) * 5,
            this.y + this.height / 2 + Math.sin(tailAngle) * tailLength + Math.sin(perpAngle) * 5
        );
        ctx.closePath();
        ctx.fill();

        // Draw comet body
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.rotate(this.rotation);

        // Outer glow
        const glowGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.width);
        glowGradient.addColorStop(0, 'rgba(255, 255, 200, 1)');
        glowGradient.addColorStop(0.3, 'rgba(255, 200, 100, 0.8)');
        glowGradient.addColorStop(0.6, 'rgba(255, 150, 50, 0.4)');
        glowGradient.addColorStop(1, 'transparent');

        ctx.fillStyle = glowGradient;
        ctx.shadowBlur = 30;
        ctx.shadowColor = 'rgba(255, 200, 100, 0.8)';
        ctx.beginPath();
        ctx.arc(0, 0, this.width, 0, Math.PI * 2);
        ctx.fill();

        // Core
        ctx.fillStyle = '#fff';
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#ffcc00';
        ctx.beginPath();
        ctx.arc(0, 0, this.width / 3, 0, Math.PI * 2);
        ctx.fill();

        // Add sparkles
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 * i) / 8 + this.rotation;
            const dist = this.width / 2;
            const x = Math.cos(angle) * dist;
            const y = Math.sin(angle) * dist;

            ctx.fillStyle = `rgba(255, 255, 255, ${0.5 + Math.random() * 0.5})`;
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }

    isOffScreen() {
        return this.x < -100 || this.x > canvas.width + 100 ||
            this.y < -100 || this.y > canvas.height + 100;
    }
}

class Satellite {
    constructor() {
        this.width = 30;
        this.height = 30;
        this.x = Math.random() * (canvas.width - this.width);
        this.y = -50;
        this.speed = 2;
        this.type = 'triple';
        this.angle = 0;
    }

    update() {
        this.y += this.speed;
        this.angle += 0.05;
        this.x += Math.sin(this.angle) * 1.5; // Gentle floating motion
    }

    draw() {
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);

        // Draw satellite body
        ctx.fillStyle = '#00aaff';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#00aaff';
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();

        // Draw orbiting rings
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 20, 5, this.angle, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(0, 0, 20, 5, -this.angle, 0, Math.PI * 2);
        ctx.stroke();

        ctx.restore();
    }

    isOffScreen() {
        return this.y > canvas.height + 50;
    }
}

class Supernova {
    constructor() {
        this.width = 35;
        this.height = 35;
        this.x = Math.random() * (canvas.width - this.width);
        this.y = -50;
        this.speed = 1.5;
        this.type = 'radial';
        this.pulse = 0;
    }

    update() {
        this.y += this.speed;
        this.pulse += 0.1;
    }

    draw() {
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);

        // Pulsing core
        const scale = 1 + Math.sin(this.pulse) * 0.2;
        ctx.scale(scale, scale);

        // Star shape
        ctx.fillStyle = '#ff00ff';
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#ff00ff';

        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 * i) / 8;
            const r = i % 2 === 0 ? 15 : 5;
            ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
        }
        ctx.closePath();
        ctx.fill();

        // Inner glow
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    isOffScreen() {
        return this.y > canvas.height + 50;
    }
}

// ==================== GAME ARRAYS ====================
let player;
let bullets = [];
let enemies = [];
let enemyBullets = [];
let stars = [];
let blackHoles = [];
let comets = [];
let powerUps = [];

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

// ==================== COLLISION DETECTION ====================
function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
        rect1.x + rect1.width > rect2.x &&
        rect1.y < rect2.y + rect2.height &&
        rect1.y + rect1.height > rect2.y;
}

// ==================== SPAWNING ====================
function spawnEnemy() {
    const timeElapsed = Date.now() - gameState.gameStartTime;
    const secondsElapsed = timeElapsed / 1000;

    let type;
    const rand = Math.random();

    // Progressive difficulty based on time
    if (secondsElapsed < 20) {
        // Phase 0 (0-20s): Only small enemies
        gameState.gamePhase = 0;
        type = 'small';
    } else if (secondsElapsed < 40) {
        // Phase 1 (20-40s): Small and medium enemies
        gameState.gamePhase = 1;
        if (rand < 0.6) {
            type = 'small';
        } else {
            type = 'medium';
        }
    } else {
        // Phase 2 (40-60s): All enemy types, more difficult
        gameState.gamePhase = 2;
        if (rand < 0.3) {
            type = 'small';
        } else if (rand < 0.65) {
            type = 'medium';
        } else {
            type = 'large';
        }
    }

    enemies.push(new Enemy(type));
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

    // INFINITE DIFFICULTY SCALING
    // Continuously accelerate difficulty over time
    gameState.currentSpawnInterval *= CONFIG.difficultyAcceleration;
    if (gameState.currentSpawnInterval < CONFIG.minSpawnInterval) {
        gameState.currentSpawnInterval = CONFIG.minSpawnInterval; // Cap at minimum for maximum chaos
    }

    // Spawn enemies (pause during explosion)
    if (!gameState.explosionActive && timestamp - gameState.lastSpawnTime > gameState.currentSpawnInterval) {
        spawnEnemy();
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

    // Spawn black hole (only once at random time)
    if (!gameState.blackHoleSpawned) {
        const timeElapsed = timestamp - gameState.gameStartTime;

        // Spawn at the predetermined random time (between 15-45 seconds)
        if (timeElapsed >= gameState.blackHoleSpawnTime) {
            spawnBlackHole();
            gameState.blackHoleSpawned = true;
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
        // Determine type based on game phase
        if (gameState.gamePhase < 2) {
            // Early/Mid game: Satellite (Triple Shot)
            powerUps.push(new Satellite());
        } else {
            // Late game: Supernova (Radial Shot)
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

// ==================== GAME STATE MANAGEMENT ====================
function startGame() {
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

    // Reset infinite life
    gameState.hasInfiniteLife = false;

    // Create player
    player = new Player();

    // Update UI
    document.getElementById('score').textContent = '0';
    updateHealthBar();

    // Show game screen
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('game-screen').classList.remove('hidden');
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

function gameOver() {
    gameState.isRunning = false;

    // Stop background music
    const music = document.getElementById('background-music');
    music.pause();

    // Update final stats
    document.getElementById('final-score').textContent = gameState.score;
    document.getElementById('enemies-killed').textContent = gameState.enemiesKilled;

    // Always show game over (no win condition in endless mode)
    const gameOverTitle = document.getElementById('gameover-title');
    gameOverTitle.textContent = 'GAME OVER';
    gameOverTitle.style.color = '#ff3366';
    gameOverTitle.style.textShadow = '0 0 30px rgba(255, 51, 102, 0.8)';

    // Show game over screen
    setTimeout(() => {
        document.getElementById('game-screen').classList.add('hidden');
        document.getElementById('gameover-screen').classList.remove('hidden');
    }, 500);
}

// ==================== EVENT LISTENERS ====================
document.getElementById('start-button').addEventListener('click', startGame);
document.getElementById('restart-button').addEventListener('click', startGame);

// Allow space to shoot continuously
setInterval(() => {
    if (gameState.isRunning && keys[' ']) {
        player.shoot();
    }
}, CONFIG.player.fireRate);
