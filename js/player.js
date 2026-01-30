// ==================== PLAYER ====================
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
